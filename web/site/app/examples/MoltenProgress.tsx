import { useEffect, useState } from "react"
import { MoltenProgress } from "pulse-blood-ui/react"

export default function Example() {
  const [done, setDone] = useState(20)
  useEffect(() => {
    const id = setInterval(() => setDone(d => (d >= 100 ? 0 : d + 5)), 500)
    return () => clearInterval(id)
  }, [])
  return (
    <MoltenProgress
      label="Forging your build"
      value={done}
    />
  )
}
