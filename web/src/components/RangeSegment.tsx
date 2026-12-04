import styles from './RangeSegment.module.css'

export const RANGES = [7, 30, 90] as const
export type Range = (typeof RANGES)[number]

export function RangeSegment({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className={styles.seg} role="group" aria-label="기간">
      {RANGES.map(r => (
        <button
          key={r}
          type="button"
          className={`type-label-sm ${styles.btn} ${r === value ? styles.on : ''}`}
          aria-pressed={r === value}
          onClick={() => onChange(r)}
        >
          {r}일
        </button>
      ))}
    </div>
  )
}
