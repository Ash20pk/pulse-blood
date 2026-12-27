import { MagnetButton } from "pulse-blood-ui/react"

export default function Example() {
  return (
    <MagnetButton onPress={() => console.log("Caught")}>
      Come closer
    </MagnetButton>
  )
}
