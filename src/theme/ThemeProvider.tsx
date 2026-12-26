import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { ThemeContext, type Theme } from './context'

/** Also read by the inline script in index.html, which avoids a flash on load. */
const STORAGE_KEY = 'ph-portfolio-theme'

function initialTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

/** Lowers the new theme over the page like a curtain (see `theme-curtain` in globals.css). */
function withCurtain(applyTheme: () => void): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion || !('startViewTransition' in document)) {
    applyTheme()
    return
  }

  const root = document.documentElement
  const transition = document.startViewTransition(() => {
    // Color transitions would show the old theme fading behind the curtain.
    root.dataset.themeSwitching = ''
    flushSync(applyTheme)
  })
  void transition.finished.finally(() => delete root.dataset.themeSwitching)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const change = useCallback((next: Theme) => {
    if (document.documentElement.dataset.theme === next) return
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // storage unavailable (private mode) — the theme still applies to this visit
    }
    withCurtain(() => setTheme(next))
  }, [])

  const toggle = useCallback(() => change(theme === 'dark' ? 'light' : 'dark'), [change, theme])

  const value = useMemo(() => ({ theme, toggle, change }), [theme, toggle, change])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
