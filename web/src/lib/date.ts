import type { DateKey } from './types'

export const WEEK = ['일', '월', '화', '수', '목', '금', '토'] as const

const pad = (n: number) => String(n).padStart(2, '0')

export function dateKey(d: Date): DateKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseKey(k: DateKey): Date {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 오늘로부터 n일 전 (now 기준) */
export function daysAgo(n: number, now = new Date()): Date {
  const d = new Date(now)
  d.setDate(d.getDate() - n)
  return d
}

/** '12월 2일 (수)' */
export function shortLabel(k: DateKey): string {
  const d = parseKey(k)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`
}

/** '2026년 12월 2일 (수)' */
export function longLabel(d: Date): string {
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`
}
