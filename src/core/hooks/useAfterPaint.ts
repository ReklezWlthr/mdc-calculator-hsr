import { useEffect, useState } from 'react'

/** False until the first paint is done, so that slow work can follow what is shown meanwhile. */
export const useAfterPaint = () => {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let timer: number
    // a frame callback runs before the paint, so the work waits one task more
    const frame = requestAnimationFrame(() => (timer = window.setTimeout(() => setReady(true))))
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [])
  return ready
}
