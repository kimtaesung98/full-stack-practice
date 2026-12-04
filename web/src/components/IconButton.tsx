import type { ButtonHTMLAttributes } from 'react'
import { Icon } from './Icon'
import styles from './IconButton.module.css'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: string
  /** 화면 읽기용 이름 (필수) */
  label: string
  size?: 'sm' | 'md'
  danger?: boolean
}

/** 아이콘만 있는 버튼. 보이는 크기는 28/36px, 누르는 영역은 최소 44px */
export function IconButton({ icon, label, size = 'md', danger = false, className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${styles.btn} ${styles[size]} ${danger ? styles.danger : ''} ${className}`}
      {...rest}
    >
      <Icon name={icon} size={size === 'sm' ? 'sm' : 'md'} />
    </button>
  )
}
