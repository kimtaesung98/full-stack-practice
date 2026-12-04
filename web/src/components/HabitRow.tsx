import { useState, type FormEvent } from 'react'
import { shortLabel } from '../lib/date'
import type { DateKey, Habit } from '../lib/types'
import { DayCheck } from './DayCheck'
import { HabitMark } from './HabitMark'
import { IconButton } from './IconButton'
import { StreakBadge } from './StreakBadge'
import styles from './HabitRow.module.css'

export const NAME_MAX = 40 // 기존 앱 입력 제한과 같음

interface Props {
  habit: Habit
  index: number
  days: { key: DateKey }[]
  todayKey: DateKey
  streak: number
  weekCount: number
  onToggle: (key: DateKey) => void
  onRename: (name: string) => void
  onDelete: () => void
}

export function HabitRow({ habit, index, days, todayKey, streak, weekCount, onToggle, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(habit.name)

  const startEdit = () => {
    setDraft(habit.name)
    setEditing(true)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const name = draft.trim()
    if (name && name !== habit.name) onRename(name)
    setEditing(false)
  }

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <div className={styles.title}>
          <HabitMark index={index} />
          {editing ? (
            <form onSubmit={submit} className={styles.renameForm}>
              <input
                className={`type-body-md ${styles.renameInput}`}
                value={draft}
                maxLength={NAME_MAX}
                aria-label="새 습관 이름"
                autoFocus
                onChange={e => setDraft(e.target.value)}
                onBlur={submit}
                onKeyDown={e => e.key === 'Escape' && setEditing(false)}
              />
            </form>
          ) : (
            // 사용자 입력은 글자로만 넣어요 (React 가 자동으로 이스케이프)
            <h3 className={`type-title-md ${styles.name}`}>{habit.name}</h3>
          )}
        </div>
        <div className={styles.tools}>
          <StreakBadge days={streak} />
          <IconButton icon="edit" label={`'${habit.name}' 이름 바꾸기`} size="sm" onClick={startEdit} />
          <IconButton icon="delete" label={`'${habit.name}' 삭제하기`} size="sm" danger onClick={onDelete} />
        </div>
      </div>
      <div className={styles.foot}>
        <span className={`type-body-sm ${styles.week}`}>주간 {weekCount}/7회</span>
        <div className={styles.days} role="group" aria-label={`${habit.name} 최근 7일`}>
          {days.map(d => (
            <DayCheck
              key={d.key}
              checked={!!habit.done[d.key]}
              isToday={d.key === todayKey}
              label={`${shortLabel(d.key)} ${habit.name}`}
              onToggle={() => onToggle(d.key)}
            />
          ))}
        </div>
      </div>
    </article>
  )
}
