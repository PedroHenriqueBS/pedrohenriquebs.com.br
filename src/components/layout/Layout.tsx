import { useCallback, useEffect, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { useLanguage } from '../../i18n'
import { useCrewPreference } from '../../hooks/useCrewPreference'
import { CrewLayer } from '../crew/CrewLayer'
import { CommandMenu } from './CommandMenu'
import { Footer } from './Footer'
import { Column } from './Frame'
import { Navbar } from './Navbar'

export function Layout() {
  const { t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const crew = useCrewPreference()
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      setMenuOpen((open) => !open)
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only z-20 rounded-md bg-accent px-4 py-2 text-sm font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t.nav.skipToContent}
      </a>
      <Navbar onOpenMenu={() => setMenuOpen(true)} />
      <main id="conteudo" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Outlet />
        {/* Carries the side guides down to the footer on short pages. */}
        <div className="flex flex-1 *:w-full">
          <Column />
        </div>
      </main>
      <Footer />
      {crew.enabled && <CrewLayer />}
      <CommandMenu open={menuOpen} onClose={closeMenu} crew={crew} />
      <ScrollRestoration />
    </div>
  )
}
