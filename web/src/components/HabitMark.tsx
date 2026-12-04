import { HABIT_MARKS } from '../lib/habits'

/** 습관 이름 앞 색 기호 (순서대로 8가지) */
export function HabitMark({ index }: { index: number }) {
  const m = HABIT_MARKS[index % HABIT_MARKS.length]
  return (
    <span className="type-label-lg" style={{ color: `var(--color-event-${m.name})` }} aria-hidden="true">
      {m.symbol}
    </span>
  )
}
