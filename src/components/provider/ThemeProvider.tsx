import { useAtomValue } from 'jotai'
import { useEffect } from 'react'
import {
  getSystemTheme,
  changePageTheme,
  setLocalTheme,
  isThemeRevealActive,
} from '@/utils/theme'
import { themeAtom } from '@/store/theme'

export function ThemeProvider() {
  const theme = useAtomValue(themeAtom)

  function handlePrefersColorSchemeChange(event: MediaQueryListEvent) {
    if (theme === 'system') {
      changePageTheme(event.matches ? 'dark' : 'light')
    }
  }

  useEffect(() => {
    setLocalTheme(theme)

    // 揭示流程由 ThemeSwitch 接管 DOM 写入时机（必须在 View Transition 回调内），
    // 这里跳过以免抢在新快照之前把主题改掉。
    if (!isThemeRevealActive()) {
      if (theme === 'system') {
        const systemTheme = getSystemTheme()
        changePageTheme(systemTheme)
      } else {
        changePageTheme(theme)
      }
    }

    const query = window.matchMedia('(prefers-color-scheme: dark)')
    query.addEventListener('change', handlePrefersColorSchemeChange)

    return () => {
      query.removeEventListener('change', handlePrefersColorSchemeChange)
    }
  }, [theme])

  return null
}
