import { RangeSlider } from "pulse-blood-ui/react"

export default function Example() {
  return (
    <RangeSlider
      label="Price"
      unit="$"
      max={500}
      defaultValue={[125, 350]}
    />
  )
}
