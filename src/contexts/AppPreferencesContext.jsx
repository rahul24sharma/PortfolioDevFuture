import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_THEME = 'portfolio-theme'
const THEME_COLOR = { dark: '#050506', light: '#ffffff' }

/** @typedef {'system' | 'light' | 'dark'} ThemeMode */

const AppPreferencesContext = createContext(null)

function readStoredTheme() {
  try {
    const v = localStorage.getItem(STORAGE_THEME)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {
    /* ignore */
  }
  return 'system'
}

export function AppPreferencesProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(readStoredTheme)
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const fn = () => setSystemPrefersDark(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  const resolvedTheme =
    themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[resolvedTheme])
  }, [resolvedTheme])

  const setThemeMode = useCallback((mode) => {
    setThemeModeState(mode)
    try {
      localStorage.setItem(STORAGE_THEME, mode)
    } catch {
      /* ignore */
    }
  }, [])

  /** Toggle between light and dark, starting from whatever is showing now. */
  const toggleTheme = useCallback(() => {
    setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setThemeMode])

  const value = useMemo(
    () => ({ themeMode, setThemeMode, resolvedTheme, toggleTheme }),
    [themeMode, setThemeMode, resolvedTheme, toggleTheme],
  )

  return <AppPreferencesContext.Provider value={value}>{children}</AppPreferencesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook colocated with provider
export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext)
  if (!ctx) throw new Error('useAppPreferences must be used within AppPreferencesProvider')
  return ctx
}
