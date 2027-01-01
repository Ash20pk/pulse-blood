// Runs pieces: loads each one's module once, sends it input, asks it for a frame, and hands the result to the painter.
import { Painter, STRIDE } from './paint'

type Packed = () => Promise<{ default: string }>

export interface Piece {
  name: string
  load: Packed
  /** Its words sit on the page itself, so they turn dark on a light page. */
  paper?: boolean
}
/** What a piece did this frame, and the values it shows. */
export interface Did { kind: 'fired' | 'on' | 'value' | 'pick'; value: number; now: [number, number] }
const KINDS = ['', 'fired', 'on', 'value', 'pick'] as const
export const Feel = { Move: 0, Down: 1, Up: 2, Leave: 3, Wheel: 4, Focus: 5, Blur: 6, Key: 7 } as const
export const Keys: Record<string, number> = { Enter: 1, ' ': 2, Escape: 3, ArrowLeft: 4, ArrowRight: 5, ArrowUp: 6, ArrowDown: 7 }

interface Core {
  memory: WebAssembly.Memory
  blood_alloc(n: number, align: number): number
  blood_free(p: number, n: number): void
  pulse_pen(p: number, n: number, one: number, two: number): bigint
  pulse_paint(pen: bigint, to: number, n: number): number
  pulse_body(w: number, h: number, demo: number): bigint
  pulse_bury(body: bigint): number
  pulse_feel(body: bigint, kind: number, x: number, y: number): void
  pulse_size(body: bigint, w: number, h: number): void
  pulse_dress(body: bigint, p: number, n: number): void
  // Each piece adds open_, close_, step_, words_ and numbers_ with its own name.
  [door: string]: unknown
}
type Door = (...a: (number | bigint)[]) => bigint
/** One piece on the page: the thing itself, and its size, input and colours. */
export interface Seat { name: string; at: bigint; body: bigint }

async function unpack(load: Packed) {
  const text = atob((await load()).default)
  const raw = Uint8Array.from(text, c => c.charCodeAt(0))
  return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}

let core: Promise<Engine> | undefined
const parts = new Map<string, Promise<unknown>>()

/** The shared core. Every piece on the page runs in it, with one pen and one memory. */
class Engine {
  private e: Core
  private pen: bigint
  private out: number
  private mesh = 0
  private room = 0
  dead = false

  constructor(e: Core, font: Uint8Array) {
    this.e = e
    // The file is the three faces end to end; its last twelve bytes give the first two lengths.
    const n = font.length - 12
    const text = new TextDecoder().decode(font.subarray(n))
    const one = Number(text.slice(0, 6)), two = one + Number(text.slice(6))
    this.pen = this.lend(font.subarray(0, n), p => e.pulse_pen(p, n, one, two))
    this.out = this.take(16, 4)
  }

  static async load(piece: Piece) {
    if (!core) {
      core = Promise.all([unpack(() => import('./data/core.js')), unpack(() => import('./data/font.js'))]).then(async ([code, font]) => {
        const { instance } = await WebAssembly.instantiate(code as BufferSource, {})
        const e = instance.exports as unknown as Core & { __wasm_call_ctors?(): void }
        e.__wasm_call_ctors?.()
        return new Engine(e, font)
      })
      // A failed download may work next time.
      core.catch(() => { core = undefined })
    }
    const main = core
    let part = parts.get(piece.name)
    if (!part) {
      part = Promise.all([main, unpack(piece.load)]).then(([m, code]) => WebAssembly.instantiate(code as BufferSource, { core: m.e } as unknown as WebAssembly.Imports))
      part.catch(() => parts.delete(piece.name))
      parts.set(piece.name, part)
    }
    await part
    return main
  }

  private take(n: number, align: number) {
    const p = this.e.blood_alloc(n, align) >>> 0
    if (!p) throw new Error('Pulse ran out of memory.')
    return p
  }

  private lend<R>(bytes: Uint8Array, use: (p: number) => R): R {
    const n = Math.max(bytes.byteLength, 16), p = this.take(n, 16)
    new Uint8Array(this.e.memory.buffer).set(bytes, p)
    try { return use(p) } finally { this.e.blood_free(p, n) }
  }
  private door(what: string, s: { name: string }) { return this.e[what + s.name] as Door }

  open(name: string, w: number, h: number, demo: boolean): Seat {
    return { name, at: this.door('open_', { name })(), body: this.e.pulse_body(w, h, demo ? 1 : 0) }
  }
  close(s: Seat) { this.door('close_', s)(s.at); this.e.pulse_bury(s.body) }
  feel(s: Seat, kind: number, x: number, y: number) { this.e.pulse_feel(s.body, kind, x, y) }
  size(s: Seat, w: number, h: number) { this.e.pulse_size(s.body, w, h) }
  dress(s: Seat, c: Uint32Array) { this.lend(new Uint8Array(c.buffer), p => this.e.pulse_dress(s.body, p, c.length)) }
  numbers(s: Seat, what: number, v: number[]) {
    this.lend(new Uint8Array(new Float32Array(v).buffer), p => this.door('numbers_', s)(s.at, what, p, v.length))
  }
  words(s: Seat, item: number, text: string) {
    const b = new TextEncoder().encode(text)
    this.lend(b, p => this.door('words_', s)(s.at, item, p, b.length))
  }

  step(s: Seat, dt: number, still: boolean): Did | undefined {
    this.door('step_', s)(s.at, s.body, this.pen, dt, still ? 1 : 0, this.out, 4)
    const [kind, value, a, b] = new Float32Array(this.e.memory.buffer, this.out, 4)
    return kind ? { kind: KINDS[kind] as Did['kind'], value, now: [a, b] } : undefined
  }

  /** The triangles of the last step, valid until the next call into the module. */
  paint(): Uint8Array {
    let n = this.e.pulse_paint(this.pen, this.mesh || 16, this.room)
    if (n > this.room) {
      if (this.mesh) this.e.blood_free(this.mesh, this.room * STRIDE)
      this.room = Math.ceil(n * 1.5)
      this.mesh = this.take(this.room * STRIDE, 16)
      n = this.e.pulse_paint(this.pen, this.mesh, this.room)
    }
    return new Uint8Array(this.e.memory.buffer, this.mesh, n * STRIDE)
  }
}

/** After a crash Blood refuses every later call into the module. So each piece in it falls back to its plain control, and pieces opened later get a new module. */
function lost(engine: Engine | undefined, why: unknown) {
  if (!(why instanceof WebAssembly.RuntimeError)) throw why
  if (!engine || engine.dead) return
  engine.dead = true
  core = undefined
  parts.clear()
  for (const a of [...actors]) a.drop(engine, why)
}

// ---- colours

let dab: CanvasRenderingContext2D | undefined
/** Any CSS colour as red, green, blue and alpha, 0 to 1. */
export function rgba(css: string): [number, number, number, number] {
  if (!dab) {
    const c = document.createElement('canvas')
    c.width = c.height = 1
    dab = c.getContext('2d', { willReadFrequently: true })!
  }
  dab.clearRect(0, 0, 1, 1)
  dab.fillStyle = '#000'
  dab.fillStyle = css
  dab.fillRect(0, 0, 1, 1)
  const d = dab.getImageData(0, 0, 1, 1).data
  return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255]
}
export function rgb24(css: string) {
  const c = rgba(css)
  return (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255)
}

function behind(el: Element): [string, number[]] {
  for (let e: Element | null = el; e; e = e.parentElement) {
    const css = getComputedStyle(e).backgroundColor
    if (css === 'transparent' || css.endsWith(', 0)')) continue
    const c = rgba(css)
    if (c[3] > 0.98) return [css, c.slice(0, 3)]
  }
  return ['', [1, 1, 1]]
}

// ---- the loop

const awake = new Set<Actor>()
let painter: Painter | undefined
let frame = 0
let last = 0
let calm: MediaQueryList | undefined

function tick(now: number) {
  const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.5)
  last = now
  // `frame` stays set meanwhile: a piece that wakes itself or another one here must not start a second loop.
  try { for (const a of [...awake]) a.run(now, dt) }
  finally { frame = awake.size ? requestAnimationFrame(tick) : 0 }
}

function wake(a: Actor) {
  awake.add(a)
  if (!frame) {
    last = performance.now() - 16
    frame = requestAnimationFrame(tick)
  }
}

export interface Look { accent?: string; bright?: string; glow?: string; text?: string; soft?: string; muted?: string; raised?: string }
const DARK: Required<Look> = { accent: '#cf1b2b', bright: '#ff4253', glow: '#ff8b94', text: '#ffffff', soft: '#d5ccd8', muted: '#aaa3ae', raised: '#231c27' }
const LIGHT: Look = { text: '#17131a', soft: '#5d5561', muted: '#6b636f' }

/** One piece on the page. */
export class Actor {
  private ctx: CanvasRenderingContext2D
  private engine?: Engine
  private seat!: Seat
  private look: Look = {}
  private seen = false
  /** Off screen it still answers input until this time, because a scrolled-away button can keep the keyboard. */
  private due = 0
  private gone = false
  private before?: Uint32Array
  private steadyAt = 0
  private back: number[] = [1, 1, 1]
  private backCss = '?'
  private backAt = -1e9
  private stops: (() => void)[] = []
  private todo: ((e: Engine, s: Seat) => void)[] = []
  onDid: (d: Did) => void = () => {}
  hold = false

  constructor(readonly canvas: HTMLCanvasElement, private piece: Piece, private w: number, private h: number, private demo: boolean, onReady: () => void, private onFail: (e: unknown) => void) {
    this.ctx = canvas.getContext('2d')!
    calm ??= matchMedia('(prefers-reduced-motion: reduce)')
    const poke = () => this.wake()
    const eye = new IntersectionObserver(es => { this.seen = es[es.length - 1].isIntersecting; this.wake() }, { rootMargin: '80px' })
    eye.observe(canvas)
    calm.addEventListener('change', poke)
    addEventListener('resize', poke)
    this.stops.push(() => eye.disconnect(), () => calm!.removeEventListener('change', poke), () => removeEventListener('resize', poke))
    Engine.load(piece).then(e => {
      if (this.gone) return
      painter ??= new Painter(() => { for (const a of actors) { a.before = undefined; a.wake() } })
      this.engine = e
      actors.add(this)
      try {
        this.seat = e.open(piece.name, this.w, this.h, demo)
        for (const f of this.todo.splice(0)) f(e, this.seat)
      } catch (why) {
        this.drop(e, why)
        lost(e, why)
        return
      }
      this.wake()
      onReady()
    }).catch(onFail)
  }

  private tell(f: (e: Engine, s: Seat) => void) {
    if (this.engine) { try { f(this.engine, this.seat) } catch (why) { lost(this.engine, why) } }
    else if (!this.gone) this.todo.push(f)
    this.wake()
  }
  private wake() {
    this.steadyAt = 0
    if (this.engine && !this.gone && (this.seen || performance.now() < this.due)) wake(this)
  }

  feel(kind: number, x = 0, y = 0) {
    this.due = performance.now() + 3000
    if (this.engine) this.tell((e, s) => e.feel(s, kind, x, y))
  }
  numbers(what: number, v: number[]) { this.tell((e, s) => e.numbers(s, what, v)) }
  words(item: number, text: string) { this.tell((e, s) => e.words(s, item, text)) }
  dress(look: Look = {}) {
    this.look = look
    const [r, g, b] = this.back
    const c = { ...DARK, ...(this.piece.paper && this.backCss !== '?' && r * 0.3 + g * 0.59 + b * 0.11 > 0.55 ? LIGHT : {}), ...look }
    this.tell((e, s) => e.dress(s, new Uint32Array([c.accent, c.bright, c.glow, c.text, c.soft, c.muted, c.raised].map(rgb24))))
  }
  size(w: number, h: number) {
    this.w = w
    this.h = h
    this.tell((e, s) => e.size(s, w, h))
  }

  run(now: number, dt: number) {
    const e = this.engine
    if (!e || this.hold || (!this.seen && now > this.due)) { awake.delete(this); return }
    const c = this.canvas
    let fresh = false
    if (now - this.backAt > 250) {
      this.backAt = now
      const [css, back] = behind(c)
      if (css !== this.backCss) {
        this.backCss = css
        this.back = back
        fresh = true
        if (this.piece.paper) this.dress(this.look)
      }
    }
    // Springs need short steps, so a slow frame takes several. That way a second lasts a second on any computer.
    const steps = Math.ceil(dt / 0.05), did: Did[] = []
    let mesh: Uint8Array
    try {
      for (let i = 0; i < steps; i++) {
        const d = e.step(this.seat, dt / steps, calm!.matches)
        if (d) did.push(d)
      }
      mesh = e.paint()
    } catch (why) { lost(e, why); return }
    const box = c.clientWidth || this.w
    const k = Math.min(devicePixelRatio || 1, 3) * box / this.w
    const pw = Math.max(1, Math.round(this.w * k)), ph = Math.max(1, Math.round(this.h * k))
    if (c.width !== pw || c.height !== ph) fresh = true
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph }
    const words = new Uint32Array(mesh.buffer, mesh.byteOffset, mesh.byteLength / 4)
    if (fresh || !this.same(words)) {
      this.before = words.slice()
      this.steadyAt = now
      painter!.draw(this.ctx, mesh, mesh.byteLength / STRIDE, this.w, this.h, this.back)
    } else if (!this.steadyAt) this.steadyAt = now
    // Nothing has moved for a while, so stop spending power until something happens.
    else if (!this.demo && now - this.steadyAt > 600) awake.delete(this)
    for (const d of did) this.onDid(d)
  }

  private same(b: Uint32Array) {
    const a = this.before
    if (!a || a.length !== b.length) return false
    for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) return false
    return true
  }

  stop() {
    this.gone = true
    awake.delete(this)
    actors.delete(this)
    for (const s of this.stops) s()
    const e = this.engine
    this.engine = undefined
    if (e) { try { e.close(this.seat) } catch (why) { lost(e, why) } }
  }

  /** The module is gone. */
  drop(from: Engine, why: unknown) {
    if (this.engine !== from) return
    this.gone = true
    this.engine = undefined
    awake.delete(this)
    actors.delete(this)
    this.onFail(why)
  }
}
const actors = new Set<Actor>()
