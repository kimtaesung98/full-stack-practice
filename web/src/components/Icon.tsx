import type { CSSProperties } from 'react'

interface Props {
  name: string
  /** px — 기본은 tokens size.icon.md (20px) */
  size?: 'sm' | 'md' | 'lg'
  filled?: boolean
}

/** Material Symbols 아이콘. 장식용이라 화면 읽기에서는 숨겨요. */
export function Icon({ name, size = 'md', filled = false }: Props) {
  const style: CSSProperties = {
    fontSize: `var(--size-icon-${size})`,
    fontVariationSettings: `'FILL' ${filled ? 1 : 0}`,
  }
  return (
    <span className="material-symbols-outlined" style={style} aria-hidden="true">
      {name}
    </span>
  )
}
