import { BlackHoleButton } from "pulse-blood/react"

export default function Example() {
  return (
    <BlackHoleButton onPress={() => console.log("Released")}>
      Hold
    </BlackHoleButton>
  )
}
