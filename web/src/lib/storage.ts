// localStorage 읽기·쓰기. 기존 앱과 같은 키·같은 구조라 기록이 그대로 이어져요.
import type { AppState } from './types'

export const STATE_KEY = 'habit-tracker-v1'
/** 기존 앱의 동기화 정보 (로그인 사용자, 서버 버전, 저장 대기 여부) */
export const SYNC_KEY = 'habit-tracker-sync'

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

/* eslint-disable @typescript-eslint/no-explicit-any -- 저장된 JSON 은 형식을 믿을 수 없어서 any 로 받고 정리해요 */
/** 기존 앱 normalize() 와 같은 규칙으로 데이터를 정리해요. */
export function normalize(d: any): AppState {
  d = d && typeof d === 'object' ? d : {}
  return {
    version: 2,
    habits: (d.habits || []).map((h: any) => ({
      id: h.id || uid(),
      name: String(h.name || ''),
      created: h.created || '',
      done: h.done || {},
    })),
    events: (d.events || []).map((e: any, i: number) => ({
      id: e.id || uid(),
      date: e.date,
      time: e.time || '',
      title: String(e.title || ''),
      c: Number.isInteger(e.c) ? ((e.c % 8) + 8) % 8 : i % 8,
      done: !!e.done,
    })),
    annivs: (d.annivs || [])
      .filter((a: any) => /^\d{2}-\d{2}$/.test(a.md))
      .map((a: any) => ({ id: a.id || uid(), md: a.md, title: String(a.title || '') })),
    challenges: (d.challenges || [])
      .filter((c: any) => c.habitId && c.start && c.end)
      .map((c: any) => ({
        id: c.id || uid(),
        habitId: c.habitId,
        target: Math.max(1, +c.target || 1),
        start: c.start,
        end: c.end,
      })),
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export const emptyState = (): AppState => ({ version: 2, habits: [], events: [], annivs: [], challenges: [] })

export function loadState(): AppState {
  try {
    const d = JSON.parse(localStorage.getItem(STATE_KEY) ?? 'null')
    if (d && Array.isArray(d.habits)) return normalize(d)
  } catch {
    /* 깨진 데이터면 빈 상태로 시작 */
  }
  return emptyState()
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state))
  } catch {
    /* 저장 공간 부족 등 — 기존 앱처럼 조용히 넘어가요 */
  }
  markDirtyIfLoggedIn()
}

export interface SyncInfo {
  user: { id: string; email: string } | null
  version: number
  dirty: boolean
  lastSync: number
}

export function loadSync(): SyncInfo {
  const base: SyncInfo = { user: null, version: 0, dirty: false, lastSync: 0 }
  try {
    return { ...base, ...JSON.parse(localStorage.getItem(SYNC_KEY) ?? 'null') }
  } catch {
    return base
  }
}

export function saveSync(s: SyncInfo): void {
  try {
    localStorage.setItem(SYNC_KEY, JSON.stringify(s))
  } catch {
    /* 무시 */
  }
}

/** 기존 앱 onLocalSaved() 와 같은 규칙: 로그인 상태면 '저장 대기'로 표시해 두어,
 *  기존 앱이 열려도 서버 것으로 덮어쓰지 않고 먼저 올리게 해요. */
function markDirtyIfLoggedIn() {
  const s = loadSync()
  if (s.user && !s.dirty) saveSync({ ...s, dirty: true })
}
