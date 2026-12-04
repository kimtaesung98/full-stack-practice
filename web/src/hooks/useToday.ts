import { useEffect, useState } from 'react'
import { dateKey } from '../lib/date'

/** 오늘 날짜. 자정이 지나거나 앱으로 돌아오면 새로 계산해요. */
export function useToday(): Date {
  const [now, setNow] = useState(() => new Date())
  const key = dateKey(now)

  useEffect(() => {
    const refresh = () => {
      const n = new Date()
      if (dateKey(n) !== key) setNow(n)
    }
    const midnight = new Date(now)
    midnight.setHours(24, 0, 1, 0)
    const t = setTimeout(refresh, midnight.getTime() - Date.now())
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(t)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [key, now])

  return now
}
