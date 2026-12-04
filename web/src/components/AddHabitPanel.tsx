import { useState, type FormEvent } from 'react'
import { NAME_MAX } from './HabitRow'
import styles from './AddHabitPanel.module.css'

interface Props {
  onAdd: (name: string) => void
  onClose: () => void
}

export function AddHabitPanel({ onAdd, onClose }: Props) {
  const [name, setName] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = name.trim()
    if (!v) return
    onAdd(v)
    setName('')
    onClose()
  }

  return (
    <form id="add-habit-panel" className={styles.panel} onSubmit={submit} onKeyDown={e => e.key === 'Escape' && onClose()}>
      <label className={styles.field}>
        <span className={`type-label-sm ${styles.label}`}>새 습관 이름</span>
        <input
          className={`type-body-md ${styles.input}`}
          type="text"
          value={name}
          maxLength={NAME_MAX}
          placeholder="예: 감사 일기 3줄 쓰기"
          autoComplete="off"
          autoFocus
          onChange={e => setName(e.target.value)}
        />
      </label>
      <div className={styles.actions}>
        <button type="button" className={`type-label-sm ${styles.btn} ${styles.secondary}`} onClick={onClose}>
          취소
        </button>
        <button type="submit" className={`type-label-sm ${styles.btn} ${styles.primary}`} disabled={!name.trim()}>
          추가하기
        </button>
      </div>
    </form>
  )
}
