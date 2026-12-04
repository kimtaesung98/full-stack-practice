import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
const THEME_KEY = 'habit-tracker-theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

/** 처음엔 기기 설정을 따르고, 버튼을 누르면 그 선택을 기억해요.
 *  <html data-theme="dark|light"> 를 바꾸면 tokens.css 의 색 변수가 바뀌어요. */
export function useTheme() {
  const [choice, setChoice] = useState<Theme | null>(stored)
  const [system, setSystem] = useState<Theme>(() => (media().matches ? 'dark' : 'light'))

  useEffect(() => {
    const m = media()
    const on = () => setSystem(m.matches ? 'dark' : 'light')
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (choice) root.dataset.theme = choice
    else delete root.dataset.theme
  }, [choice])

  const theme: Theme = choice ?? system
  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setChoice(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      /* 무시 */
    }
  }, [theme])

  return { theme, toggle }
}
