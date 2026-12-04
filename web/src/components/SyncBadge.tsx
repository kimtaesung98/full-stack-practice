import type { SyncStatus } from '../hooks/useSync'
import styles from './SyncBadge.module.css'

const LABEL: Record<SyncStatus, { text: string; tone: 'neutral' | 'success' | 'warning' | 'error' }> = {
  checking: { text: '확인 중', tone: 'neutral' },
  local: { text: '○ 이 기기에 저장', tone: 'neutral' },
  syncing: { text: '◌ 동기화 중', tone: 'neutral' },
  synced: { text: '● 동기화됨', tone: 'success' },
  offline: { text: '▲ 오프라인', tone: 'warning' },
  error: { text: '! 동기화 실패', tone: 'error' },
}

/** 색 + 기호 + 글자로 상태를 보여줘요 (색만으로 구분하지 않기) */
export function SyncBadge({ status, mock }: { status: SyncStatus; mock: boolean }) {
  const { text, tone } = LABEL[status]
  return (
    <span className={`type-label-sm ${styles.badge} ${styles[tone]}`} role="status" title={mock ? '목 모드: 가짜 서버와 동기화 중이에요' : undefined}>
      {text}
      {mock && <span className={styles.mock}>목</span>}
    </span>
  )
}
