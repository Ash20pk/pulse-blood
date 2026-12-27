import { VoltButton } from "pulse-blood/react"

export default function Example() {
  return (
    <VoltButton onPress={() => console.log("Zap")}>
      Power up
    </VoltButton>
  )
}
