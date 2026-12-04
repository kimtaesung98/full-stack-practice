import { WEEK } from '../lib/date'
import styles from './WeekHeader.module.css'

/** 체크 칸 위 요일 줄. 마지막 칸은 '오늘' */
export function WeekHeader({ days }: { days: { date: Date }[] }) {
  return (
    <div className={styles.row} aria-hidden="true">
      <span className="type-label-sm">최근 7일 기록</span>
      <div className={styles.days}>
        {days.map((d, i) => {
          const today = i === days.length - 1
          return (
            <span key={i} className={`type-label-sm ${today ? styles.today : ''}`}>
              {today ? '오늘' : WEEK[d.date.getDay()]}
            </span>
          )
        })}
      </div>
    </div>
  )
}
