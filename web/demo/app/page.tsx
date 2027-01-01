import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import {
  BlackHoleButton, CodeInput, DayNightSwitch, Dial, Donut, ElasticSlider, FloodButton, HoldButton, InkCheckbox, LiquidBars, LiquidGauge,
  LiquidSwitch, LiveCandles, LiveTotal, MagnetButton, MoltenProgress, MorphButton, OrbitRadio, PulseLoader, RangeSlider, SignalGlobe,
  SlideButton, SplitFlap, Stepper, StretchTabs, VoiceOrb, VoltButton,
} from "pulse-blood-ui/react"
import type { Bar } from "pulse-blood-ui/react"
import "./style.css"

const TRAFFIC = [
  { label: "Direct", value: 38, color: "#cf1b2b" },
  { label: "Search", value: 27, color: "#ff8a5c" },
  { label: "Social", value: 21, color: "#7a2bd0" },
  { label: "Email", value: 14, color: "#d9ccd2" },
]

// Made-up prices, the same on every load.
function firstBars(): Bar[] {
  let seed = 7, price = 100
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 34 }, () => {
    const open = price
    price += (roll() - 0.48) * 14
    return { open, close: price, high: Math.max(open, price) + roll() * 5, low: Math.min(open, price) - roll() * 5 }
  })
}

function useMarket() {
  const [bars, setBars] = useState(firstBars)
  useEffect(() => {
    let n = 0
    const id = setInterval(() => {
      n++
      setBars(old => {
        const last = old[old.length - 1]
        if (n % 5 === 0) return [...old.slice(1), { open: last.close, close: last.close, high: last.close, low: last.close }]
        const close = last.close + (Math.random() - 0.5) * 7
        return [...old.slice(0, -1), { ...last, close, high: Math.max(last.high, close), low: Math.min(last.low, close) }]
      })
    }, 240)
    return () => clearInterval(id)
  }, [])
  return bars
}

const REVENUE = [42, 66, 50, 82, 60, 93, 72, 55, 80].map((value, i) => ({ label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"][i], value }))
const SIZES = ["Small", "Medium", "Large"] as const
const SPANS = ["Day", "Week", "Month", "Year"]
const BOARD = ["Now boarding", "Gate 7 open", "Shipped today", "Stay curious"]

function Card({ name, note, wide, children }: { name: string; note: ReactNode; wide?: boolean; children: ReactNode }) {
  return <figure className={wide ? "wide" : undefined} data-piece={name}>
    {children}
    <figcaption><b>{name}</b><span aria-live="polite">{note}</span></figcaption>
  </figure>
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2>{title}</h2><div className="grid">{children}</div></section>
}

/** Counts how often it was used. */
function useCount() {
  const [n, set] = useState(0)
  return [`Used ${n} ${n === 1 ? "time" : "times"}`, () => set(k => k + 1)] as const
}

export default function Page() {
  const [dark, setDark] = useState(true)
  const [flood, onFlood] = useCount(), [magnet, onMagnet] = useCount(), [volt, onVolt] = useCount(), [hole, onHole] = useCount()
  const [slide, onSlide] = useCount(), [hold, onHold] = useCount(), [pay, onPay] = useCount()
  const [night, setNight] = useState(false)
  const [ink, setInk] = useState(true)
  const [voice, setVoice] = useState(false)
  const [size, setSize] = useState(1)
  const [span, setSpan] = useState(1)
  const [bend, setBend] = useState(50)
  const [dial, setDial] = useState(68)
  const [price, setPrice] = useState<[number, number]>([125, 350])
  const [count, setCount] = useState(128)
  const [code, setCode] = useState("")
  const [slice, setSlice] = useState(0)
  const [board, setBoard] = useState(0)
  const [total, setTotal] = useState(48294)
  const bars = useMarket()

  return (
    <main data-theme={dark ? "dark" : "light"}>
      <title>Pulse on Vessel</title>
      <link rel="icon" href="/pulse.svg" />
      <header>
        <h1>Pulse on Vessel</h1>
        <p>Twenty-seven animated pieces written in Blood, running as React components.</p>
      </header>
      <Group title="Buttons">
        <Card name="FloodButton" note={flood}><FloodButton onPress={onFlood}>Get started</FloodButton></Card>
        <Card name="MagnetButton" note={magnet}><MagnetButton onPress={onMagnet}>Come closer</MagnetButton></Card>
        <Card name="VoltButton" note={volt}><VoltButton onPress={onVolt}>Power up</VoltButton></Card>
        <Card name="BlackHoleButton" note={hole}><BlackHoleButton onPress={onHole}>Hold</BlackHoleButton></Card>
        <Card name="HoldButton" note={hold}><HoldButton done="Launched" onPress={onHold}>Hold to launch</HoldButton></Card>
        <Card name="SlideButton" note={slide}><SlideButton done="Paid" onPress={onSlide}>Slide to pay</SlideButton></Card>
        <Card name="MorphButton" note={pay}><MorphButton onPress={() => new Promise<void>(done => setTimeout(() => { onPay(); done() }, 900))}>Pay $24</MorphButton></Card>
      </Group>
      <Group title="Switches and choices">
        <Card name="LiquidSwitch" note={dark ? "Dark page" : "Light page"}><LiquidSwitch label="Dark page" on={dark} onChange={setDark} /></Card>
        <Card name="DayNightSwitch" note={night ? "Night" : "Day"}><DayNightSwitch label="Night" on={night} onChange={setNight} /></Card>
        <Card name="InkCheckbox" note={ink ? "Ticked" : "Not ticked"}><InkCheckbox label="Remember me" on={ink} onChange={setInk} /></Card>
        <Card name="VoiceOrb" note={voice ? "Awake" : "Asleep"}><VoiceOrb label="Voice" on={voice} onChange={setVoice} /></Card>
        <Card name="OrbitRadio" note={SIZES[size]}><OrbitRadio label="Size" items={SIZES} selected={size} onSelect={setSize} /></Card>
        <Card name="StretchTabs" note={SPANS[span]}><StretchTabs label="Period" items={SPANS} selected={span} onSelect={setSpan} /></Card>
      </Group>
      <Group title="Numbers and typing">
        <Card name="ElasticSlider" note={bend}><ElasticSlider label="Volume" value={bend} onChange={setBend} /></Card>
        <Card name="Dial" note={dial}><Dial label="Warmth" value={dial} onChange={setDial} /></Card>
        <Card name="RangeSlider" note={`$${price[0]} to $${price[1]}`}><RangeSlider label="Price" unit="$" max={500} value={price} onChange={setPrice} /></Card>
        <Card name="Stepper" note={count}><Stepper label="Seats" value={count} onChange={setCount} /></Card>
        <Card name="CodeInput" note={code.length === 6 ? "Complete" : "Type six digits"} wide><CodeInput value={code} onChange={setCode} /></Card>
      </Group>
      <Group title="Charts">
        <Card name="Donut" note={TRAFFIC[slice].label}><Donut label="Visits by source" data={TRAFFIC} selected={slice} onSelect={setSlice} /></Card>
        <Card name="LiveCandles" note="Example prices" wide><LiveCandles label="Example price" bars={bars} /></Card>
        <Card name="LiquidGauge" note="Follows the slider"><LiquidGauge label="Volume" value={bend} /></Card>
        <Card name="LiquidBars" note="Swipe across" wide><LiquidBars title="Revenue by month, sample" data={REVENUE} highlight={5} max={100} /></Card>
        <Card name="SignalGlobe" note="Drag to spin"><SignalGlobe /></Card>
      </Group>
      <Group title="Waiting and words">
        <Card name="PulseLoader" note="Loading"><PulseLoader /></Card>
        <Card name="MoltenProgress" note="Follows the dial"><MoltenProgress label="Forging your build" value={dial} /></Card>
        <Card name="LiveTotal" note={<button className="plain" onClick={() => setTotal(t => t + 137)}>Add a sale</button>}><LiveTotal label="Sales today" value={total} /></Card>
        <Card name="SplitFlap" note={<button className="plain" onClick={() => setBoard(b => (b + 1) % BOARD.length)}>Next message</button>} wide><SplitFlap>{BOARD[board]}</SplitFlap></Card>
      </Group>
    </main>
  )
}
