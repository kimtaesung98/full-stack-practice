import { useEffect, useRef, useState } from 'react'
import { ApiError, USE_MOCK, api } from '../lib/api'
import { mergeState } from '../lib/habits'
import { loadSync, saveSync, type SyncInfo } from '../lib/storage'
import type { AppState } from '../lib/types'

/** local: 로그인 안 함(이 기기에만 저장) · syncing · synced · offline · error */
export type SyncStatus = 'checking' | 'local' | 'syncing' | 'synced' | 'offline' | 'error'

const PUSH_DELAY = 1200 // 기존 앱과 같은 디바운스
const same = (a: AppState, b: AppState) => JSON.stringify(a) === JSON.stringify(b)

/**
 * 기존 앱의 동기화 규칙을 따라요.
 *  - 시작할 때 서버 것을 받아 id 기준으로 합침 (지우지 않고 합치기만 해서 기록이 사라지지 않음)
 *  - 바뀌면 1.2초 뒤 올림, 409(다른 기기가 먼저 저장)면 합친 뒤 다시 올림
 * 목 모드에서는 동기화 정보(habit-tracker-sync)를 localStorage 에 쓰지 않아요.
 */
export function useSync(state: AppState, replace: (s: AppState) => void): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>('checking')
  const info = useRef<SyncInfo>(USE_MOCK ? { user: null, version: 0, dirty: false, lastSync: 0 } : loadSync())
  const ready = useRef(false)
  const latest = useRef(state)
  latest.current = state
  /** 마지막으로 서버와 맞춘 데이터 — 같으면 다시 올리지 않아요 */
  const lastSynced = useRef<AppState | null>(null)

  const persist = (patch: Partial<SyncInfo>) => {
    info.current = { ...info.current, ...patch }
    if (!USE_MOCK) saveSync(info.current)
  }

  const fail = (e: unknown) => {
    if (e instanceof ApiError && e.offline) setStatus('offline')
    else if (e instanceof ApiError && e.status === 0) setStatus('local') // API 없음 (정적 미리보기 등)
    else setStatus('error')
  }

  async function push(data: AppState) {
    setStatus('syncing')
    let sent = data
    let r = await api.putData(sent, info.current.version)
    if (!r.ok) {
      // 다른 기기가 먼저 저장 → 합쳐서 한 번 더
      sent = r.conflict.data ? mergeState(data, r.conflict.data) : data
      if (!same(sent, latest.current)) replace(sent)
      persist({ version: r.conflict.version })
      r = await api.putData(sent, info.current.version)
      if (!r.ok) throw new ApiError('conflict', 409)
    }
    persist({ version: r.version, dirty: false, lastSync: Date.now() })
    lastSynced.current = sent
    setStatus('synced')
  }

  // 시작: 로그인 확인 → 받아서 합치기 → 필요하면 올리기
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const user = await api.me()
        if (cancelled) return
        if (!user) {
          setStatus('local')
          return
        }
        persist({ user: { id: user.id, email: user.email } })
        setStatus('syncing')
        const remote = await api.getData()
        if (cancelled) return
        const local = latest.current
        const merged = remote.data ? mergeState(local, remote.data) : local
        if (!same(merged, local)) replace(merged)
        persist({ version: remote.version })
        ready.current = true
        if (!remote.data || !same(merged, remote.data) || info.current.dirty) await push(merged)
        else {
          lastSynced.current = merged
          setStatus('synced')
        }
      } catch (e) {
        if (!cancelled) fail(e)
      }
    })()
    return () => {
      cancelled = true
    }
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 바뀔 때마다 1.2초 뒤 올리기
  useEffect(() => {
    if (!ready.current || !info.current.user) return
    if (lastSynced.current && same(state, lastSynced.current)) return
    const t = setTimeout(() => {
      push(latest.current).catch(fail)
    }, PUSH_DELAY)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  return status
}
