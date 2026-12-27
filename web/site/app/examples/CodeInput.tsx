import { CodeInput } from "pulse-blood/react"

export default function Example() {
  return (
    <CodeInput onComplete={code => console.log(code)} />
  )
}
