import { useEffect, useState } from "react"
import { LiveCandles } from "pulse-blood-ui/react"

// Made-up prices. Swap in your own feed.
type Bar = { open: number; close: number; high: number; low: number }
function next(open: number, roll: () => number): Bar {
  const close = open + (roll() - 0.48) * 12
  return { open, close, high: Math.max(open, close) + roll() * 4, low: Math.min(open, close) - roll() * 4 }
}
function first() {
  let seed = 7
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const bars = [next(100, roll)]
  while (bars.length < 34) bars.push(next(bars[bars.length - 1].close, roll))
  return bars
}

export default function Example() {
  const [bars, setBars] = useState(first)
  useEffect(() => {
    const id = setInterval(() => setBars(b => [...b.slice(1), next(b[b.length - 1].close, Math.random)]), 1200)
    return () => clearInterval(id)
  }, [])
  return (
    <LiveCandles label="Example price" bars={bars} />
  )
}
