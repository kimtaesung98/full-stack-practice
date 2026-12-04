import { useMemo } from 'react'
import { WEEK, shortLabel } from '../lib/date'
import { averageRate, dailySeries } from '../lib/habits'
import type { Habit } from '../lib/types'
import { RangeSegment, type Range } from './RangeSegment'
import styles from './DailyChart.module.css'

/** 이 값보다 낮은 날은 옅은 색 막대 (Stitch: 50% 막대가 secondary-container) */
const LOW = 0.6
const pct = (r: number) => `${Math.round(r * 100)}%`

interface Props {
  habits: Habit[]
  range: Range
  onRangeChange: (r: Range) => void
  now: Date
}

export function DailyChart({ habits, range, onRangeChange, now }: Props) {
  const series = useMemo(() => dailySeries(habits, range, now), [habits, range, now])
  const avg = averageRate(series)
  const wide = range === 7 // 7일은 막대마다 % 와 요일 표시
  const labelEvery = range <= 30 ? 7 : 15

  return (
    <section className={styles.card} aria-labelledby="chart-title">
      <div className={styles.head}>
        <div>
          <h3 id="chart-title" className="type-title-md">
            일별 달성률
          </h3>
          <p className={`type-body-sm mono ${styles.sub}`}>
            최근 {range}일 평균 {pct(avg)}
          </p>
        </div>
        <RangeSegment value={range} onChange={onRangeChange} />
      </div>

      <div
        className={`${styles.chart} ${wide ? styles.wide : styles.narrow}`}
        style={{ gridTemplateColumns: `repeat(${series.length}, 1fr)` }}
        role="img"
        aria-label={`최근 ${range}일 일별 달성률, 평균 ${pct(avg)}`}
      >
        {series.map((s, i) => {
          const today = i === series.length - 1
          const fromEnd = series.length - 1 - i
          const showLabel = wide || fromEnd % labelEvery === 0
          const tip = `${shortLabel(s.key)} · ` + (s.total ? `${s.done}/${s.total} (${pct(s.rate ?? 0)})` : '습관 없음')
          return (
            <div key={s.key} className={styles.col} title={tip}>
              {wide && <span className={`type-label-sm mono ${styles.value} ${today ? styles.todayText : ''}`}>{s.rate === null ? '' : pct(s.rate)}</span>}
              <div className={styles.track}>
                {s.rate !== null && s.rate > 0 && (
                  <div
                    className={`${styles.bar} ${today ? styles.barToday : s.rate < LOW ? styles.barLow : ''}`}
                    style={{ height: `${s.rate * 100}%` }}
                  />
                )}
              </div>
              <span className={`type-label-sm ${styles.axis} ${today ? styles.todayText : ''}`}>
                {showLabel ? (today ? '오늘' : wide ? WEEK[s.date.getDay()] : `${s.date.getMonth() + 1}/${s.date.getDate()}`) : ''}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
