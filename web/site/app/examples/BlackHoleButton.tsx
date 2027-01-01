import { BlackHoleButton } from "pulse-blood-ui/react"

export default function Example() {
  return (
    <BlackHoleButton onPress={() => console.log("Released")}>
      Hold
    </BlackHoleButton>
  )
}
