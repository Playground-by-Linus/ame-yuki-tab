import { useEffect, useState } from 'react'

const MINUTE = 60_000

/** 每到整分鐘更新一次的目前時間。 */
export const useCurrentMinute = () => {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timeout: number
    const schedule = () => {
      timeout = window.setTimeout(tick, MINUTE - (Date.now() % MINUTE) + 20)
    }
    const tick = () => {
      setNow(new Date())
      schedule()
    }
    schedule()
    return () => window.clearTimeout(timeout)
  }, [])

  return now
}
