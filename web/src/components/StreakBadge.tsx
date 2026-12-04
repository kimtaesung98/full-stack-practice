import styles from './StreakBadge.module.css'

/** 🔥 연속 일수. 0일이면 흐린 색 */
export function StreakBadge({ days }: { days: number }) {
  return (
    <span className={`mono type-mono-md ${styles.badge} ${days > 0 ? styles.active : ''}`} title={`${days}일 연속`}>
      <span aria-hidden="true">{'🔥 '}</span>
      {days}일<span className="sr-only"> 연속</span>
    </span>
  )
}
