import { useEffect, useState } from 'react'
import type { StudentTestDetail } from '../../api/studentContracts'
import { remainingSecondsFromServerClock } from '../../api/studentWorkspace'

export function useCountdown(test?: StudentTestDetail) {
  const [clock, setClock] = useState({ sample: '', elapsed: 0 })
  const sample = test?.serverNow
  useEffect(() => {
    if (!sample) return
    const start = performance.now()
    const tick = () => setClock({ sample, elapsed: performance.now() - start })
    const timer = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [sample])
  return test ? remainingSecondsFromServerClock(test.deadline, test.serverNow,
    clock.sample === test.serverNow ? clock.elapsed : 0) : null
}
