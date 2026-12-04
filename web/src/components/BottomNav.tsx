import { Icon } from './Icon'
import styles from './BottomNav.module.css'

const TABS = [
  { id: 'habits', label: '습관', icon: 'check_circle' },
  { id: 'calendar', label: '캘린더', icon: 'calendar_month' },
  { id: 'challenge', label: '챌린지', icon: 'emoji_events' },
  { id: 'share', label: '공유', icon: 'share' },
  { id: 'settings', label: '설정', icon: 'settings' },
] as const

export type TabId = (typeof TABS)[number]['id']

interface Props {
  current: TabId
  /** 아직 만들지 않은 탭은 누를 수 없게 해요 */
  available: readonly TabId[]
  onSelect: (id: TabId) => void
}

export function BottomNav({ current, available, onSelect }: Props) {
  return (
    <nav aria-label="하단 메뉴" className={styles.nav}>
      {TABS.map(t => {
        const active = t.id === current
        const ready = available.includes(t.id)
        return (
          <button
            key={t.id}
            type="button"
            className={`${styles.tab} ${active ? styles.active : ''}`}
            aria-current={active ? 'page' : undefined}
            disabled={!ready}
            title={ready ? undefined : '다음 단계에서 만들어요'}
            onClick={() => onSelect(t.id)}
          >
            <Icon name={t.icon} size="lg" filled={active} />
            <span className="type-label-sm">{t.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
