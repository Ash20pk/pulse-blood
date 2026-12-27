import { useEffect, useRef } from "react"
import { slime, use } from "./creature"

const W = 460, H = 330, EDGE = 262

/** The creature from the film, hanging over the top edge of the screen and watching the pointer. */
export function Creature({ hide }: { hide: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const hidden = useRef(hide)
  const wake = useRef(() => {})
  useEffect(() => { hidden.current = hide; wake.current() }, [hide])
  useEffect(() => {
    const c = canvas.current!, x = c.getContext("2d")!
    const calm = matchMedia("(prefers-reduced-motion: reduce)")
    const k = Math.min(devicePixelRatio || 1, 2)
    c.width = W * k; c.height = H * k
    let id = 0, up = calm.matches ? 1 : 0, last = 0, seen = true
    const look: [number, number] = [-0.6, 0.5], want: [number, number] = [-0.6, 0.5]
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05), t = calm.matches ? 1 : now / 1000
      last = now
      const to = hidden.current ? 0 : 1
      up += (to - up) * (calm.matches ? 1 : 1 - Math.exp(-dt * 7))
      for (const i of [0, 1] as const) look[i] += (want[i] - look[i]) * (calm.matches ? 1 : 1 - Math.exp(-dt * 12))
      x.setTransform(k, 0, 0, k, 0, 0)
      x.clearRect(0, 0, W, H)
      const y = EDGE + 190 - 226 * up, blink = calm.matches ? 0 : Math.max(0, 1 - Math.abs((t % 4.3) - 4.1) * 12)
      x.save()
      x.beginPath(); x.rect(0, 0, W, EDGE); x.clip()
      use(x, t)
      slime(230, y, [0.6, 0.6 + 0.015 * Math.sin(t * 3)], 0.02 * Math.sin(t * 1.7), t * 0.45, { look, blink, jaw: 0.3, mad: 0.25, drip: 0 })
      x.restore()
      if (up > 0.5) for (const at of [30, 354]) for (let i = 0; i < 4; i++) {
        // Four fingers folded over the edge; the rest of the arm is behind the screen.
        const left = at + i * 20, long = [38, 46, 44, 34][i] * Math.min(1, (up - 0.5) * 2), top = EDGE - 20
        x.beginPath(); x.roundRect(left, top, 19, 20 + long, 9.5)
        x.fillStyle = "#c5131d"; x.fill(); x.lineWidth = 6; x.strokeStyle = "#0a0809"; x.stroke()
        x.beginPath(); x.moveTo(left + 7, top + 9); x.lineTo(left + 7, top + 20); x.lineWidth = 3.5; x.lineCap = "round"; x.strokeStyle = "#ffb9b0"; x.stroke()
      }
      id = !seen || (calm.matches && Math.abs(want[0] - look[0]) < 0.01) || (to === 0 && up < 0.01) ? 0 : requestAnimationFrame(draw)
    }
    wake.current = () => { if (!id && seen) { last = performance.now(); id = requestAnimationFrame(draw) } }
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * 0.55, d = Math.hypot(dx, dy) || 1, g = Math.min(1, d / 160)
      want[0] = dx / d * g; want[1] = dy / d * g
      wake.current()
    }
    const eye = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; wake.current() })
    eye.observe(c)
    addEventListener("pointermove", move)
    wake.current()
    return () => { cancelAnimationFrame(id); eye.disconnect(); removeEventListener("pointermove", move) }
  }, [])
  return <canvas ref={canvas} className="creature" aria-hidden="true" />
}
