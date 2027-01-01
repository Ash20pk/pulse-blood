import { Donut } from "pulse-blood-ui/react"

const visits = [
  { label: "Direct", value: 38, color: "#cf1b2b" },
  { label: "Search", value: 27, color: "#ff8a5c" },
  { label: "Social", value: 21, color: "#7a2bd0" },
  { label: "Email", value: 14, color: "#d9ccd2" },
]

export default function Example() {
  return (
    <Donut label="Visits by source" data={visits} />
  )
}
