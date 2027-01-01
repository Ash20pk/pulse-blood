import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from 'react'
import { Actor, Feel, Keys, rgb24 } from './stage'
import type { Did, Look, Piece } from './stage'

export type { Look }

// React warns about layout effects on the server, where they do nothing anyway.
const useSoon = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export interface Common {
  /** Size in points. The piece keeps its own proportions inside it. */
  width?: number
  height?: number
  /** Makes the whole piece larger or smaller. */
  scale?: number
  /** Colours, as any CSS colour. Words that sit on the page turn dark by themselves on a light page. */
  look?: Look
  /** Plays by itself until someone touches it. For showcases. */
  demo?: boolean
  className?: string
  style?: CSSProperties
}

/** Present for screen readers, keyboards and forms, but not for the eye. */
const HIDDEN: CSSProperties = { position: 'absolute', width: 1, height: 1, margin: 0, padding: 0, border: 0, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', opacity: 0, pointerEvents: 'none' }

/** The same control in plain sight, for a browser that cannot draw the picture. */
const PLAIN: CSSProperties = { position: 'relative', zIndex: 1, maxWidth: '80%' }

interface Frame extends Common { piece: Piece; w: number; h: number; disabled?: boolean; did?: (d: Did) => void }

/** Puts a piece in a canvas and keeps it in step with React. */
function useActor({ piece, w, h, width = w, height = h, scale = 1, look, demo = false, disabled = false, className, style, did }: Frame) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const actor = useRef<Actor | null>(null)
  const heard = useRef(did)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ring, setRing] = useState(false)
  useSoon(() => { heard.current = did })

  useSoon(() => {
    const a = new Actor(canvas.current!, piece, width, height, demo, () => setReady(true), e => { console.error(e); setReady(false); setFailed(true) })
    a.onDid = d => heard.current?.(d)
    actor.current = a
    return () => { a.stop(); actor.current = null; setReady(false); setFailed(false) }
    // Size changes go through `size`, below, so the piece keeps its state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [piece, demo])

  useSoon(() => { actor.current?.size(width, height) }, [width, height, piece, demo])
  const colours = JSON.stringify(look ?? {})
  useSoon(() => { actor.current?.dress(JSON.parse(colours)) }, [colours, piece, demo])

  const spot = useCallback((e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width * width, (e.clientY - r.top) / r.height * height] as const
  }, [width, height])
  const tell = (kind: number, x = 0, y = 0) => { if (!disabled) actor.current?.feel(kind, x, y) }
  const hover = {
    onPointerMove: (e: PointerEvent) => tell(Feel.Move, ...spot(e)),
    onPointerLeave: () => tell(Feel.Leave),
  }
  const hands = {
    ...hover,
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0 || disabled || failed) return
      e.currentTarget.setPointerCapture(e.pointerId)
      tell(Feel.Down, ...spot(e))
    },
    onPointerUp: (e: PointerEvent) => {
      if (e.button !== 0) return
      tell(Feel.Up, ...spot(e))
      // A finger is gone once it lifts; a mouse is still there.
      if (e.pointerType !== 'mouse') tell(Feel.Leave)
    },
    onPointerCancel: () => tell(Feel.Leave),
    onFocus: (e: FocusEvent) => { tell(Feel.Focus); setRing((e.target as Element).matches(':focus-visible')) },
    onBlur: () => { tell(Feel.Blur); setRing(false) },
  }
  const frame: CSSProperties = {
    position: 'relative', display: 'inline-block', width: width * scale, aspectRatio: `${width} / ${height}`, maxWidth: '100%', flexShrink: 0,
    padding: 0, border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'center',
    touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none', WebkitTapHighlightColor: 'transparent',
    outline: ring ? '2px solid currentColor' : 'none', outlineOffset: -2, borderRadius: 16,
    opacity: disabled ? 0.5 : undefined, ...style,
  }
  const face = (say: ReactNode) => <>
    <canvas ref={canvas} aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', opacity: ready ? 1 : 0, transition: 'opacity .2s' }} />
    {failed ? <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>{say}</span> : null}
  </>
  return { actor, hands, hover, frame, face, failed, spare: failed ? PLAIN : HIDDEN, box: { className, style: frame } }
}

/** A value the owner may control. `settle` changes whenever the picture has to be put back in line with it. */
function useOwn<T>(given: T | undefined, first: T, onChange?: (v: T) => void) {
  const [own, setOwn] = useState(first)
  const [settle, setSettle] = useState(0)
  const now = given ?? own
  const set = (v: T) => {
    setOwn(v)
    if (v !== now) onChange?.(v)
    setSettle(n => n + 1)
  }
  return [now, set, settle] as const
}

const piece = (name: string, load: Piece['load'], paper = false): Piece => ({ name, load, paper })

// ---- buttons

export interface ButtonProps extends Common {
  /** The words on the button. */
  children: string
  onPress?: () => void
  disabled?: boolean
}
const FLOOD = piece('flood', () => import('./data/flood.js'))
const MAGNET = piece('magnet', () => import('./data/magnet.js'))
const SLIDE = piece('slide', () => import('./data/slide.js'))
const VOLT = piece('volt', () => import('./data/volt.js'))
const HOLE = piece('hole', () => import('./data/hole.js'))
const HOLD = piece('hold', () => import('./data/hold.js'))
const PAY = piece('pay', () => import('./data/pay.js'))

function Press({ children, onPress, done, seconds, onFire, ...p }: ButtonProps & { piece: Piece; w: number; h: number; done?: string; seconds?: number; onFire?: (a: Actor) => void }) {
  const fire = () => onFire ? onFire(actor.current!) : onPress?.()
  const { actor, hands, face, failed, box } = useActor({ ...p, did: d => { if (d.kind === 'fired') fire() } })
  const { demo } = p
  useSoon(() => { actor.current?.words(0, children) }, [children, demo, actor])
  useSoon(() => { if (done !== undefined) actor.current?.words(1, done) }, [done, demo, actor])
  useSoon(() => { if (seconds !== undefined) actor.current?.numbers(0, [Math.max(0.1, seconds)]) }, [seconds, demo, actor])
  // The pointer goes to the piece itself, so a click that arrives without one came from a keyboard or a screen reader.
  return <button type="button" aria-label={children} disabled={p.disabled} {...box} {...hands} style={{ ...box.style, cursor: p.disabled ? 'default' : 'pointer', border: failed ? '1px solid' : 0 }}
    onClick={e => { if (failed) fire(); else if (e.detail === 0) actor.current?.feel(Feel.Key, Keys.Enter) }}>{face(children)}</button>
}

/** Liquid pours in from wherever the pointer enters. */
export function FloodButton(p: ButtonProps) { return <Press piece={FLOOD} w={280} h={120} {...p} /> }
/** A field of filings turns to the pointer, and the button leans after it. */
export function MagnetButton(p: ButtonProps) { return <Press piece={MAGNET} w={340} h={240} {...p} /> }
/** Current crawls round the edge and jumps to the pointer. Keep the label short. */
export function VoltButton(p: ButtonProps) { return <Press piece={VOLT} w={280} h={150} {...p} /> }
/** Hold to feed it, let go and it throws everything back. `onPress` runs on letting go. */
export function BlackHoleButton(p: ButtonProps) { return <Press piece={HOLE} w={340} h={260} {...p} /> }
/** Drag the knob all the way across. It springs back unless you make it. Enter does the whole slide. */
export function SlideButton({ done = 'Done', ...p }: ButtonProps & { done?: string }) { return <Press piece={SLIDE} w={320} h={150} done={done} {...p} /> }
/** Fills while you hold, then bursts. `onPress` runs when it is full. */
export function HoldButton({ done = 'Done', seconds = 1.1, ...p }: ButtonProps & { done?: string; seconds?: number }) { return <Press piece={HOLD} w={320} h={170} done={done} seconds={seconds} {...p} /> }
/** Button, then loader, then tick. Give it a promise and it spins until the promise settles; if that fails it goes back to a button. */
export function MorphButton({ onPress, ...p }: Omit<ButtonProps, 'onPress'> & { onPress?: () => void | Promise<unknown> }) {
  return <Press piece={PAY} w={280} h={150} {...p} onFire={a => {
    const work = onPress?.()
    a.numbers(0, [work ? 0 : 1])
    work?.then(() => a.numbers(1, [1]), e => { a.numbers(2, [1]); console.error(e) })
  }} />
}

// ---- switches

export interface ToggleProps extends Common {
  /** Set it to control the switch yourself; leave it out and it keeps its own state. */
  on?: boolean
  defaultOn?: boolean
  onChange?: (on: boolean) => void
  /** What it controls, for screen readers. */
  label: string
  disabled?: boolean
  /** Sends the value with a form. */
  name?: string
}
const TOG = piece('tog', () => import('./data/tog.js'))
const SUN = piece('sun', () => import('./data/sun.js'))
const INKB = piece('inkb', () => import('./data/inkb.js'))
const VOICE = piece('voice', () => import('./data/voice.js'))

function Toggle({ on, defaultOn = false, onChange, label, name, role, level, words, ...p }: ToggleProps & { piece: Piece; w: number; h: number; role?: 'switch' | 'checkbox'; level?: number; words?: [string, string] }) {
  const [now, set, settle] = useOwn(on, defaultOn, onChange)
  const { actor, hands, face, failed, box } = useActor({ ...p, did: d => { if (d.kind === 'on') set(d.value > 0.5) } })
  const { demo } = p
  useSoon(() => { actor.current?.numbers(0, [now ? 1 : 0]) }, [now, settle, demo, actor])
  useSoon(() => { if (level !== undefined) actor.current?.numbers(1, [clamp(level, 0, 1)]) }, [level, demo, actor])
  const [idle, awake] = words ?? []
  useSoon(() => {
    if (idle !== undefined) actor.current?.words(0, idle)
    if (awake !== undefined) actor.current?.words(1, awake)
  }, [idle, awake, demo, actor])
  return <button type="button" role={role} aria-checked={role ? now : undefined} aria-pressed={role ? undefined : now} aria-label={label} disabled={p.disabled} {...box} {...hands}
    style={{ ...box.style, cursor: p.disabled ? 'default' : 'pointer', border: failed ? '1px solid' : 0 }} onClick={e => { if (failed) set(!now); else if (e.detail === 0) actor.current?.feel(Feel.Key, Keys[' ']) }}>
    {face(`${label}: ${now ? 'on' : 'off'}`)}
    {name ? <input type="hidden" name={name} value={now ? 'on' : 'off'} disabled={p.disabled} /> : null}
  </button>
}

/** The knob stretches across, then snaps together. */
export function LiquidSwitch(p: ToggleProps) { return <Toggle piece={TOG} w={204} h={140} role="switch" {...p} /> }
/** The moon slides across the sun and the stars come up. On means night. */
export function DayNightSwitch(p: ToggleProps) { return <Toggle piece={SUN} w={330} h={160} role="switch" {...p} /> }
/** Ink floods the box, then the tick is drawn through it. */
export function InkCheckbox(p: ToggleProps) { return <Toggle piece={INKB} w={180} h={180} role="checkbox" {...p} /> }
/** Tap to wake it. Feed `level` from a microphone, 0 to 1. */
export function VoiceOrb({ level = 1, idle = 'Tap', awake = 'Listening', ...p }: ToggleProps & { level?: number; idle?: string; awake?: string }) {
  return <Toggle piece={VOICE} w={260} h={260} level={level} words={[idle, awake]} {...p} />
}

// ---- one of several

export interface ChoiceProps extends Common {
  selected?: number
  defaultSelected?: number
  onSelect?: (index: number) => void
  /** What is being chosen, for screen readers. */
  label: string
  disabled?: boolean
  /** Sends the chosen word with a form. */
  name?: string
}
const ORAD = piece('orad', () => import('./data/orad.js'), true)
const PILL = piece('pill', () => import('./data/pill.js'))

function Choice({ items, selected, defaultSelected = 0, onSelect, label, name, counted, ...p }: ChoiceProps & { items: readonly string[]; piece: Piece; w: number; h: number; counted: boolean }) {
  const [now, set, settle] = useOwn(selected, defaultSelected, onSelect)
  const at = clamp(now, 0, Math.max(0, items.length - 1))
  const { actor, hands, face, failed, spare, box } = useActor({ ...p, did: d => { if (d.kind === 'pick') set(d.value) } })
  const group = useId()
  const key = JSON.stringify(items), { demo } = p
  useSoon(() => { items.forEach((t, i) => actor.current?.words(i, t)) }, [key, demo, actor])
  useSoon(() => { actor.current?.numbers(0, counted ? [items.length, at] : [at]) }, [at, settle, key, demo, actor, counted])
  return <div role="radiogroup" aria-label={label} {...box} {...hands} style={{ ...box.style, cursor: 'pointer' }}>
    {face(null)}
    {items.map((t, i) => <Fragment key={i}>
      <input type="radio" name={name ?? group} value={t} aria-label={t} checked={i === at} disabled={p.disabled} onChange={() => set(i)} style={spare} />
      {failed ? <span aria-hidden="true" style={{ position: 'relative', marginRight: 10 }} onClick={() => { if (!p.disabled) set(i) }}>{t}</span> : null}
    </Fragment>)}
  </div>
}

/** The dot leaps from one choice to the next, moons in tow. Always three choices. */
export function OrbitRadio(p: ChoiceProps & { items: readonly [string, string, string] }) { return <Choice piece={ORAD} w={320} h={170} counted={false} {...p} /> }
/** One end of the pill races ahead and pulls the other across. Best with short words. */
export function StretchTabs(p: ChoiceProps & { items: readonly string[] }) { return <Choice piece={PILL} w={Math.max(1, p.items.length) * 72 + 32} h={90} counted {...p} /> }

// ---- numbers

export interface SliderProps extends Common {
  /** 0 to 100. */
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** What it sets, for screen readers. */
  label: string
  disabled?: boolean
  name?: string
}
const BEND = piece('bend', () => import('./data/bend.js'), true)
const DIAL = piece('dial', () => import('./data/dial.js'))
const RANGE = piece('range', () => import('./data/range.js'), true)
const COUNT = piece('count', () => import('./data/count.js'), true)

function Slide({ value, defaultValue = 50, onChange, label, name, ...p }: SliderProps & { piece: Piece; w: number; h: number }) {
  const [now, set, settle] = useOwn(value, defaultValue, onChange)
  const { actor, hands, face, spare, box } = useActor({ ...p, did: d => { if (d.kind === 'value') set(Math.round(d.value * 100)) } })
  const { demo } = p
  useSoon(() => { actor.current?.numbers(0, [clamp(now, 0, 100) / 100]) }, [now, settle, demo, actor])
  return <div {...box} {...hands} style={{ ...box.style, cursor: 'pointer' }}>
    {face(`${label}: ${now}`)}
    <input type="range" min={0} max={100} value={now} name={name} aria-label={label} disabled={p.disabled} onChange={e => set(+e.target.value)} style={spare} />
  </div>
}

/** The track gives way under the knob. */
export function ElasticSlider(p: SliderProps) { return <Slide piece={BEND} w={320} h={170} {...p} /> }
/** Drag sideways to turn; the notches lean toward the mark. */
export function Dial(p: SliderProps) { return <Slide piece={DIAL} w={260} h={230} {...p} /> }

export interface RangeSliderProps extends Common {
  /** The low and high end, 0 to `max`. */
  value?: readonly [number, number]
  defaultValue?: readonly [number, number]
  onChange?: (value: [number, number]) => void
  max?: number
  /** Written before each number. */
  unit?: string
  label: string
  disabled?: boolean
}
/** Two thumbs in one skin that thins as they part. */
export function RangeSlider({ value, defaultValue, onChange, max = 100, unit = '', label, ...p }: RangeSliderProps) {
  const [own, setOwn] = useState<readonly [number, number]>(defaultValue ?? [max * 0.25, max * 0.7])
  const [settle, setSettle] = useState(0)
  const [low, high] = value ?? own
  // The thumbs keep a little apart, as they do under a pointer.
  const gap = max * 0.08
  const set = (a: number, b: number) => {
    const next: [number, number] = [Math.round(a), Math.round(b)]
    setOwn(next)
    if (next[0] !== low || next[1] !== high) onChange?.(next)
    setSettle(n => n + 1)
  }
  const { actor, hands, face, spare, box } = useActor({ ...p, piece: RANGE, w: 340, h: 170, did: d => { if (d.kind === 'value') set(d.now[0] * max, d.now[1] * max) } })
  const { demo } = p
  useSoon(() => { actor.current?.words(0, unit) }, [unit, demo, actor])
  useSoon(() => { actor.current?.numbers(0, [clamp(low / max, 0, 1), clamp(high / max, 0, 1), max]) }, [low, high, max, settle, demo, actor])
  return <div role="group" aria-label={label} {...box} {...hands} style={{ ...box.style, cursor: 'pointer' }}>
    {face(`${label}: ${unit}${low} to ${unit}${high}`)}
    <input type="range" min={0} max={max} value={low} aria-label="From" aria-valuetext={unit + low} disabled={p.disabled} onChange={e => set(Math.min(+e.target.value, high - gap), high)} style={spare} />
    <input type="range" min={0} max={max} value={high} aria-label="To" aria-valuetext={unit + high} disabled={p.disabled} onChange={e => set(low, Math.max(+e.target.value, low + gap))} style={spare} />
  </div>
}

/** The digits spin like a counter. Whole numbers from 0 to 999. */
export function Stepper({ value, defaultValue = 0, onChange, max = 999, label, name, ...p }: SliderProps & { max?: number }) {
  const [now, set, settle] = useOwn(value, defaultValue, onChange)
  const most = clamp(max, 0, 999)
  const { actor, hands, face, spare, box } = useActor({ ...p, piece: COUNT, w: 320, h: 150, did: d => { if (d.kind === 'value') set(d.value) } })
  const { demo } = p
  useSoon(() => { actor.current?.numbers(0, [clamp(Math.round(now), 0, most), most]) }, [now, most, settle, demo, actor])
  return <div {...box} {...hands} style={{ ...box.style, cursor: 'pointer' }}>
    {face(`${label}: ${now}`)}
    <input type="number" min={0} max={most} value={now} name={name} aria-label={label} disabled={p.disabled} onChange={e => set(clamp(Math.round(+e.target.value) || 0, 0, most))} style={spare} />
  </div>
}

// ---- typing

const OTP = piece('otp', () => import('./data/otp.js'))
export interface CodeInputProps extends Common {
  value?: string
  onChange?: (code: string) => void
  /** Runs when the sixth digit lands. */
  onComplete?: (code: string) => void
  label?: string
  name?: string
  disabled?: boolean
  autoFocus?: boolean
}
/** Six digits, each landing with a thud. Codes sent by text message fill themselves in where the browser can. */
export function CodeInput({ value, onChange, onComplete, label = 'Six digit code', name, autoFocus, ...p }: CodeInputProps) {
  const [own, setOwn] = useState('')
  const code = (value ?? own).replace(/\D/g, '').slice(0, 6)
  const { actor, face, failed, box } = useActor({ ...p, piece: OTP, w: 440, h: 130 })
  const { demo } = p
  useSoon(() => { if (!demo) actor.current?.words(0, code) }, [code, demo, actor])
  return <div {...box}>
    {face(null)}
    <input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} aria-label={label} name={name} value={code} disabled={p.disabled} autoFocus={autoFocus}
      onChange={e => {
        const next = e.target.value.replace(/\D/g, '').slice(0, 6)
        setOwn(next)
        onChange?.(next)
        if (next.length === 6 && code.length < 6) onComplete?.(next)
      }}
      // It lies over the picture, so a tap opens the keyboard and paste works, but only the picture shows.
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, padding: 0, border: 0, borderRadius: 'inherit', background: 'none', color: 'transparent', caretColor: 'transparent', fontSize: 16, textAlign: 'center', cursor: 'text', ...(failed ? { color: 'inherit', caretColor: 'auto', border: '1px solid', letterSpacing: '.5em' } : null) }} />
  </div>
}

// ---- charts

const DONUT = piece('donut', () => import('./data/donut.js'), true)
const CANDLE = piece('candle', () => import('./data/candle.js'))
const ORB = piece('orb', () => import('./data/orb.js'))
const SLOSH = piece('slosh', () => import('./data/slosh.js'), true)
const GLOBE = piece('globe', () => import('./data/globe.js'), true)

export interface Slice { label: string; value: number; color: string }
export interface DonutProps extends Common {
  /** Up to eight slices. */
  data: readonly Slice[]
  label: string
  /** The slice in front. Leave it out and the chart keeps its own. */
  selected?: number
  onSelect?: (index: number) => void
}
/** Slices step forward as you pass. */
export function Donut({ data, label, selected, onSelect, ...p }: DonutProps) {
  const rows = data.slice(0, 8)
  const [now, set, settle] = useOwn(selected, 0, onSelect)
  const at = clamp(now, 0, Math.max(0, rows.length - 1))
  const { actor, hands, face, spare, box } = useActor({ ...p, piece: DONUT, w: 260, h: 230, did: d => { if (d.kind === 'pick') set(d.value) } })
  const key = JSON.stringify(rows), { demo } = p
  useSoon(() => {
    const a = actor.current
    if (!a) return
    a.hold = !rows.length
    a.numbers(0, rows.flatMap(r => [r.value, rgb24(r.color)]))
    rows.forEach((r, i) => a.words(i, r.label))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, demo, actor])
  useSoon(() => { actor.current?.numbers(1, [at]) }, [at, settle, key, demo, actor])
  const sum = rows.reduce((n, r) => n + Math.max(0, r.value), 0) || 1
  const share = (r: Slice) => `${r.label}, ${Math.round(Math.max(0, r.value) / sum * 100)}%`
  return <div {...box} {...hands}>
    {face(rows.map(share).join(' · '))}
    <input type="range" min={0} max={Math.max(0, rows.length - 1)} value={at} aria-label={label} aria-valuetext={rows[at] ? share(rows[at]) : 'No data'} onChange={e => set(+e.target.value)} style={spare} />
  </div>
}

export interface Bar { open: number; close: number; high: number; low: number }
const flat = (b: Bar) => [b.open, b.close, b.high, b.low]
const alike = (a?: Bar, b?: Bar) => !!a && !!b && a.open === b.open && a.close === b.close && a.high === b.high && a.low === b.low
/** Prices arrive while you watch. Oldest first; the last 34 are shown. Add one and the chart slides, change the last and it moves. */
export function LiveCandles({ bars, label, ...p }: Common & { bars: readonly Bar[]; label: string }) {
  const { actor, hover, face, box } = useActor({ ...p, piece: CANDLE, w: 560, h: 260 })
  const had = useRef<{ actor: Actor | null; bars: readonly Bar[] }>({ actor: null, bars: [] })
  const { demo } = p
  useSoon(() => {
    const a = actor.current
    if (!a) return
    const old = had.current.actor === a ? had.current.bars : [], n = bars.length, m = old.length
    had.current = { actor: a, bars }
    // Without prices the piece would make some up, so it shows nothing instead.
    a.hold = !n
    if (!n) return
    if (m > 1 && n === m && alike(old[m - 2], bars[n - 2]) && alike(old[0], bars[0])) a.numbers(2, flat(bars[n - 1]))
    else if (m > 1 && n > 2 && alike(old[m - 2], bars[n - 3])) {
      a.numbers(2, flat(bars[n - 2]))
      a.numbers(1, flat(bars[n - 1]))
    } else a.numbers(0, bars.slice(-34).flatMap(flat))
  }, [bars, demo, actor])
  const end = bars[bars.length - 1]
  const say = end ? `${label}. Latest ${end.close.toFixed(2)}, ${end.close >= end.open ? 'up' : 'down'} from ${end.open.toFixed(2)}.` : `${label}. No data yet.`
  return <div role="img" aria-label={say} {...box} {...hover}>{face(say)}</div>
}

/** A glass of liquid, 0 to 100. */
export function LiquidGauge({ value, label, ...p }: Common & { value: number; label: string }) {
  const { actor, hover, face, box } = useActor({ ...p, piece: ORB, w: 250, h: 250 })
  const v = clamp(value, 0, 100), { demo } = p
  useSoon(() => { actor.current?.numbers(0, [v / 100]) }, [v, demo, actor])
  return <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} {...box} {...hover}>{face(`${label}: ${Math.round(v)}%`)}</div>
}

/** Bars of liquid that slosh as you swipe across. Up to twelve. */
export function LiquidBars({ data, title, highlight = -1, max, ...p }: Common & { data: readonly { label: string; value: number }[]; title: string; highlight?: number; max?: number }) {
  const rows = data.slice(0, 12)
  const { actor, hover, face, box } = useActor({ ...p, piece: SLOSH, w: 560, h: 260 })
  const top = max ?? Math.max(...rows.map(r => r.value), 1e-9) * 1.05
  const key = JSON.stringify([rows.map(r => clamp(r.value / top, 0, 1)), highlight]), { demo } = p
  const names = JSON.stringify(rows.map(r => r.label))
  useSoon(() => { actor.current?.words(0, title); actor.current?.words(1, '') }, [title, demo, actor])
  useSoon(() => { (JSON.parse(names) as string[]).forEach((t, i) => actor.current?.words(i + 2, t)) }, [names, demo, actor])
  useSoon(() => {
    const [bars, best] = JSON.parse(key) as [number[], number]
    actor.current?.numbers(0, [best, ...bars])
  }, [key, demo, actor])
  const say = `${title}. ${rows.map(r => `${r.label}: ${r.value}`).join(', ')}.`
  return <div role="img" aria-label={say} {...box} {...hover}>{face(say)}</div>
}

/** Drag to spin it. For show: the signals are not data. */
export function SignalGlobe({ label = 'Globe', ...p }: Common & { label?: string }) {
  const { hands, face, box } = useActor({ ...p, piece: GLOBE, w: 260, h: 260 })
  return <div role="img" aria-label={label} {...box} {...hands} style={{ ...box.style, cursor: 'grab' }}>{face(label)}</div>
}

// ---- waiting

const ECG = piece('ecg', () => import('./data/ecg.js'))
const MOLTEN = piece('molten', () => import('./data/molten.js'), true)
/** A heartbeat for anything still working. */
export function PulseLoader({ label = 'Loading', ...p }: Common & { label?: string }) {
  const { face, box } = useActor({ ...p, piece: ECG, w: 320, h: 190 })
  return <div role="status" aria-label={label} {...box}>{face(label)}</div>
}
/** A bar that is white hot at the tip, 0 to 100. */
export function MoltenProgress({ value, label, ...p }: Common & { value: number; label: string }) {
  const { actor, face, box } = useActor({ ...p, piece: MOLTEN, w: 340, h: 170 })
  const v = clamp(value, 0, 100), { demo } = p
  useSoon(() => { actor.current?.words(0, label) }, [label, demo, actor])
  useSoon(() => { actor.current?.numbers(0, [v / 100]) }, [v, demo, actor])
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} {...box}>{face(`${label}: ${Math.round(v)}%`)}</div>
}

// ---- words

const TICKR = piece('tickr', () => import('./data/tickr.js'), true)
const FLAP = piece('flap', () => import('./data/flap.js'))
/** Every digit has weight. Whole numbers up to 99,999. */
export function LiveTotal({ value, sign = '$', label, ...p }: Common & { value: number; sign?: string; label: string }) {
  const { actor, hover, face, box } = useActor({ ...p, piece: TICKR, w: 300, h: 190 })
  const v = clamp(Math.round(value), 0, 99999), { demo } = p
  useSoon(() => { actor.current?.words(0, sign); actor.current?.words(1, '') }, [sign, demo, actor])
  useSoon(() => { actor.current?.numbers(0, [v]) }, [v, demo, actor])
  const say = `${label}: ${sign}${v.toLocaleString('en')}`
  return <div role="img" aria-label={say} {...box} {...hover}>{face(say)}</div>
}
/** Change the text and every letter clatters into place. Up to thirteen capitals. */
export function SplitFlap({ children, ...p }: Common & { children: string }) {
  const { actor, face, box } = useActor({ ...p, piece: FLAP, w: 620, h: 110 })
  const text = children.toUpperCase().slice(0, 13), { demo } = p
  useSoon(() => { actor.current?.words(0, text) }, [text, demo, actor])
  return <div role="img" aria-label={children} {...box}>{face(children)}</div>
}
