import type { Theme } from '../hooks/useTheme'
import type { SyncStatus } from '../hooks/useSync'
import { IconButton } from './IconButton'
import { SyncBadge } from './SyncBadge'
import styles from './AppHeader.module.css'

interface Props {
  syncStatus: SyncStatus
  mock: boolean
  theme: Theme
  onToggleTheme: () => void
}

export function AppHeader({ syncStatus, mock, theme, onToggleTheme }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={`type-label-lg ${styles.mark}`} aria-hidden="true">
          ●
        </span>
        <h1 className="type-title-md">습관 트래커</h1>
      </div>
      <div className={styles.actions}>
        <SyncBadge status={syncStatus} mock={mock} />
        <IconButton
          icon={theme === 'dark' ? 'light_mode' : 'dark_mode'}
          label={theme === 'dark' ? '라이트 모드로 바꾸기' : '다크 모드로 바꾸기'}
          onClick={onToggleTheme}
        />
      </div>
    </header>
  )
}
