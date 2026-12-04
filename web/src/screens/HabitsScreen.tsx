import { useMemo, useState } from 'react'
import { AddHabitPanel } from '../components/AddHabitPanel'
import { DailyChart } from '../components/DailyChart'
import { HabitRow } from '../components/HabitRow'
import { Icon } from '../components/Icon'
import type { Range } from '../components/RangeSegment'
import { WeekHeader } from '../components/WeekHeader'
import { dateKey, longLabel } from '../lib/date'
import { addHabit, lastDays, removeHabit, renameHabit, streak, toggleDay, weekCount } from '../lib/habits'
import { uid } from '../lib/storage'
import type { AppState } from '../lib/types'
import styles from './HabitsScreen.module.css'

interface Props {
  state: AppState
  update: (fn: (s: AppState) => AppState) => void
  now: Date
}

/** 01-habits: 오늘의 습관 + 7일 체크 + 일별 달성률 */
export function HabitsScreen({ state, update, now }: Props) {
  const [adding, setAdding] = useState(false)
  const [range, setRange] = useState<Range>(7)

  const habits = state.habits
  const todayKey = dateKey(now)
  const days = useMemo(() => lastDays(7, now), [now])
  const doneToday = habits.filter(h => h.done[todayKey]).length

  const onDelete = (id: string, name: string) => {
    // 기존 앱과 같은 확인 문구
    if (window.confirm(`'${name}' 습관을 삭제할까요? 연결된 도전 과제도 함께 지워져요.`)) {
      update(s => removeHabit(s, id))
    }
  }

  return (
    <main className={styles.main}>
      <section className={styles.heading}>
        <div>
          <h2 className="type-headline-md">오늘의 습관</h2>
          <p className={`type-body-sm ${styles.summary}`}>
            {longLabel(now)}
            {habits.length > 0 && ` · ${doneToday}/${habits.length} 달성했어요`}
          </p>
        </div>
        <button
          type="button"
          className={`type-label-sm ${styles.addBtn}`}
          aria-expanded={adding}
          aria-controls="add-habit-panel"
          onClick={() => setAdding(v => !v)}
        >
          <Icon name="add" />
          습관 추가
        </button>
      </section>

      {adding && (
        <AddHabitPanel
          onAdd={name => update(s => addHabit(s, { id: uid(), name, created: todayKey, done: {} }))}
          onClose={() => setAdding(false)}
        />
      )}

      {habits.length === 0 ? (
        <div className={`type-body-md ${styles.empty}`}>아직 습관이 없어요. 위의 ‘습관 추가’로 하나 만들어 보세요.</div>
      ) : (
        <>
          <WeekHeader days={days} />
          <section className={styles.list} aria-label="습관 목록">
            {habits.map((h, i) => (
              <HabitRow
                key={h.id}
                habit={h}
                index={i}
                days={days}
                todayKey={todayKey}
                streak={streak(h, now)}
                weekCount={weekCount(h, now)}
                onToggle={key => update(s => toggleDay(s, h.id, key))}
                onRename={name => update(s => renameHabit(s, h.id, name))}
                onDelete={() => onDelete(h.id, h.name)}
              />
            ))}
          </section>
          <DailyChart habits={habits} range={range} onRangeChange={setRange} now={now} />
        </>
      )}
    </main>
  )
}
