import { OrbitRadio } from "pulse-blood-ui/react"

export default function Example() {
  return (
    <OrbitRadio
      label="Size"
      items={["Small", "Medium", "Large"]}
      defaultSelected={1}
    />
  )
}
