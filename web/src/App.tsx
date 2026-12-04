import { useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { BottomNav, type TabId } from './components/BottomNav'
import { useAppState } from './hooks/useAppState'
import { useSync } from './hooks/useSync'
import { useTheme } from './hooks/useTheme'
import { useToday } from './hooks/useToday'
import { USE_MOCK } from './lib/api'
import { HabitsScreen } from './screens/HabitsScreen'
import styles from './App.module.css'

/** 지금 만든 탭. 다음 단계에서 하나씩 늘려요. */
const AVAILABLE: readonly TabId[] = ['habits']

export default function App() {
  const { state, update, replace } = useAppState()
  const syncStatus = useSync(state, replace)
  const { theme, toggle } = useTheme()
  const now = useToday()
  const [tab, setTab] = useState<TabId>('habits')

  return (
    <div className={styles.frame}>
      <div className={styles.app}>
        <AppHeader syncStatus={syncStatus} mock={USE_MOCK} theme={theme} onToggleTheme={toggle} />
        {tab === 'habits' && <HabitsScreen state={state} update={update} now={now} />}
        <BottomNav current={tab} available={AVAILABLE} onSelect={setTab} />
      </div>
    </div>
  )
}
