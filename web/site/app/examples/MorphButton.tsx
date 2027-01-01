import { MorphButton } from "pulse-blood-ui/react"

// Return a promise and the button waits for it.
const pay = () => new Promise(done => setTimeout(done, 1200))

export default function Example() {
  return (
    <MorphButton onPress={pay}>
      Pay $24
    </MorphButton>
  )
}
