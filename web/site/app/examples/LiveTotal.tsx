import { useEffect, useState } from "react"
import { LiveTotal } from "pulse-blood-ui/react"

export default function Example() {
  const [total, setTotal] = useState(48294)
  useEffect(() => {
    const id = setInterval(() => setTotal(t => t + 137), 2500)
    return () => clearInterval(id)
  }, [])
  return (
    <LiveTotal
      label="Sales today"
      sign="$"
      value={total}
    />
  )
}
