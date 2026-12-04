// 기존 public/index.html 의 state 구조 그대로 (localStorage 'habit-tracker-v1', version 2)

/** 'YYYY-MM-DD' (기기 시간대 기준) */
export type DateKey = string

export interface Habit {
  id: string
  name: string
  /** 만든 날 (DateKey). 옛 데이터는 빈 문자열일 수 있음 */
  created: DateKey | ''
  /** 체크한 날 → true. 체크 해제하면 키를 지움 */
  done: Record<DateKey, true>
}

export interface CalendarEvent {
  id: string
  date: DateKey
  time: string
  title: string
  /** 색 번호 0–7 */
  c: number
  done: boolean
}

export interface Anniversary {
  id: string
  /** 'MM-DD' */
  md: string
  title: string
}

export interface Challenge {
  id: string
  habitId: string
  target: number
  start: DateKey
  end: DateKey
}

export interface AppState {
  version: 2
  habits: Habit[]
  events: CalendarEvent[]
  annivs: Anniversary[]
  challenges: Challenge[]
}
