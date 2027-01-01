import { LiquidBars } from "pulse-blood-ui/react"

const months = [
  { label: "Jan", value: 42 }, { label: "Feb", value: 66 }, { label: "Mar", value: 50 },
  { label: "Apr", value: 82 }, { label: "May", value: 60 }, { label: "Jun", value: 93 },
  { label: "Jul", value: 72 }, { label: "Aug", value: 55 }, { label: "Sep", value: 80 },
]

export default function Example() {
  return (
    <LiquidBars
      title="Revenue by month, sample"
      data={months}
      highlight={5}
    />
  )
}
