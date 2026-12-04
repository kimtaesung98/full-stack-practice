import styles from './DayCheck.module.css'

interface Props {
  checked: boolean
  isToday: boolean
  /** 화면 읽기용: '12월 2일 (수) 물 마시기' */
  label: string
  disabled?: boolean
  onToggle: () => void
}

/** 7일 체크 칸 한 개. 체크 = ✓, 안 함 = - (색만으로 구분하지 않게 기호도 표시) */
export function DayCheck({ checked, isToday, label, disabled, onToggle }: Props) {
  return (
    <button
      type="button"
      className={`type-label-sm ${styles.check} ${checked ? styles.on : styles.off} ${isToday ? styles.today : ''}`}
      aria-pressed={checked}
      aria-label={`${label} ${checked ? '완료' : '안 함'}`}
      disabled={disabled}
      onClick={onToggle}
    >
      <span aria-hidden="true">{checked ? '✓' : '-'}</span>
    </button>
  )
}
