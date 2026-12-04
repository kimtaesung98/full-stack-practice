// 습관 계산 — 기존 앱의 streak(), dailySeries() 와 같은 규칙
import { dateKey, daysAgo } from './date'
import type { AppState, DateKey, Habit } from './types'

/** 연속 일수. 오늘 아직 안 했으면 어제부터 셈 (오늘 안 했다고 바로 0이 되지 않게) */
export function streak(h: Habit, now = new Date()): number {
  let i = h.done[dateKey(daysAgo(0, now))] ? 0 : 1
  let c = 0
  while (h.done[dateKey(daysAgo(i, now))]) {
    c++
    i++
  }
  return c
}

/** 최근 n일의 날짜 키 (오래된 날 → 오늘) */
export function lastDays(n: number, now = new Date()): { key: DateKey; date: Date }[] {
  const out = []
  for (let i = n - 1; i >= 0; i--) {
    const date = daysAgo(i, now)
    out.push({ key: dateKey(date), date })
  }
  return out
}

/** 최근 7일 중 체크한 날 수 */
export function weekCount(h: Habit, now = new Date()): number {
  return lastDays(7, now).filter(d => h.done[d.key]).length
}

export interface DayRate {
  key: DateKey
  date: Date
  done: number
  total: number
  /** 그날 있던 습관이 없으면 null */
  rate: number | null
}

/** 일별 달성률. 그날 이후에 만든 습관은 빼고 계산 */
export function dailySeries(habits: Habit[], n: number, now = new Date()): DayRate[] {
  return lastDays(n, now).map(({ key, date }) => {
    const active = habits.filter(h => !h.created || h.created <= key)
    const done = active.filter(h => h.done[key]).length
    return { key, date, done, total: active.length, rate: active.length ? done / active.length : null }
  })
}

export function averageRate(series: DayRate[]): number {
  const valid = series.filter(s => s.rate !== null)
  return valid.length ? valid.reduce((a, s) => a + (s.rate ?? 0), 0) / valid.length : 0
}

/* ---------- 상태 변경 (원본을 바꾸지 않고 새 객체를 돌려줘요) ---------- */

export function toggleDay(state: AppState, id: string, key: DateKey): AppState {
  return {
    ...state,
    habits: state.habits.map(h => {
      if (h.id !== id) return h
      const done = { ...h.done }
      if (done[key]) delete done[key]
      else done[key] = true
      return { ...h, done }
    }),
  }
}

export function addHabit(state: AppState, habit: Habit): AppState {
  return { ...state, habits: [...state.habits, habit] }
}

export function renameHabit(state: AppState, id: string, name: string): AppState {
  return { ...state, habits: state.habits.map(h => (h.id === id ? { ...h, name } : h)) }
}

/** 습관을 지우면 연결된 도전 과제도 함께 지워요 (기존 앱과 같음) */
export function removeHabit(state: AppState, id: string): AppState {
  return {
    ...state,
    habits: state.habits.filter(h => h.id !== id),
    challenges: state.challenges.filter(c => c.habitId !== id),
  }
}

/** 서버 데이터와 합치기 — 기존 앱 mergeState(): id 기준 합집합, 같은 id는 로컬 우선, 습관 체크는 합침 */
export function mergeState(local: AppState, remote: AppState): AppState {
  function byId<T extends { id: string }>(l: T[], r: T[], pick?: (a: T, b: T) => T): T[] {
    const m = new Map(r.map(x => [x.id, x]))
    for (const x of l) m.set(x.id, m.has(x.id) && pick ? pick(x, m.get(x.id)!) : x)
    return [...m.values()]
  }
  return {
    version: 2,
    habits: byId(local.habits, remote.habits, (l, s) => ({ ...s, ...l, done: { ...s.done, ...l.done } })),
    events: byId(local.events, remote.events),
    annivs: byId(local.annivs, remote.annivs),
    challenges: byId(local.challenges, remote.challenges),
  }
}

/** 습관 앞 기호 — design/tokens.json color.event 순서 (색만으로 구분하지 않게 기호도 함께) */
export const HABIT_MARKS = [
  { name: 'cobalt', symbol: '●' },
  { name: 'pine', symbol: '■' },
  { name: 'amber', symbol: '▲' },
  { name: 'crimson', symbol: '◆' },
  { name: 'plum', symbol: '♥' },
  { name: 'teal', symbol: '✚' },
  { name: 'coral', symbol: '★' },
  { name: 'slate', symbol: '▼' },
] as const
