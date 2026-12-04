import { useCallback, useEffect, useState } from 'react'
import { STATE_KEY, loadState, saveState } from '../lib/storage'
import type { AppState } from '../lib/types'

/** localStorage('habit-tracker-v1') 와 연결된 앱 상태.
 *  update(fn) 로 바꾸면 바로 저장돼요. 다른 탭에서 바뀌어도 따라가요. */
export function useAppState() {
  const [state, setState] = useState<AppState>(loadState)

  const update = useCallback((fn: (s: AppState) => AppState) => {
    setState(prev => {
      const next = fn(prev)
      if (next !== prev) saveState(next)
      return next
    })
  }, [])

  /** 서버에서 받은 데이터를 적용 (저장은 하되 '저장 대기' 표시는 sync 쪽에서 관리) */
  const replace = useCallback((next: AppState) => {
    saveState(next)
    setState(next)
  }, [])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STATE_KEY) setState(loadState())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return { state, update, replace }
}
