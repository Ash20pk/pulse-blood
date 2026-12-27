import { useEffect, useState } from "react"
import { SplitFlap } from "pulse-blood-ui/react"

const messages = ["Now boarding", "Gate 7 open", "Shipped today", "Stay curious"]

export default function Example() {
  const [at, setAt] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setAt(i => (i + 1) % messages.length), 4000)
    return () => clearInterval(id)
  }, [])
  return (
    <SplitFlap>{messages[at]}</SplitFlap>
  )
}
