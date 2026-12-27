import { SlideButton } from "pulse-blood-ui/react"

export default function Example() {
  return (
    <SlideButton done="Paid" onPress={() => console.log("Paid")}>
      Slide to pay
    </SlideButton>
  )
}
