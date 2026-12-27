import { CodeInput } from "pulse-blood-ui/react"

export default function Example() {
  return (
    <CodeInput onComplete={code => console.log(code)} />
  )
}
