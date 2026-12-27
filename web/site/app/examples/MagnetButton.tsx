import { MagnetButton } from "pulse-blood/react"

export default function Example() {
  return (
    <MagnetButton onPress={() => console.log("Caught")}>
      Come closer
    </MagnetButton>
  )
}
