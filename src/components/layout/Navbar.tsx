import type { ButtonHTMLAttributes } from 'react'
import { NavLink } from 'react-router'
import { useLanguage } from '../../i18n'
import { useTheme } from '../../theme'
import { MoonIcon, SearchIcon, SunIcon } from '../ui/icons'
import { Column, Rule } from './Frame'

const isApple = /Mac|iPhone|iPad/.test(navigator.userAgent)

function ToolButton({ label, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-md px-2 text-muted transition-colors hover:bg-surface hover:text-ink ${className}`}
      {...rest}
    />
  )
}

export function Navbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { lang, t, toggle: toggleLanguage } = useLanguage()
  const { theme, toggle: toggleTheme } = useTheme()

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/projetos', label: t.nav.projects },
    { to: '/experiencia', label: t.nav.experience },
  ]

  return (
    <header className="sticky top-0 z-10 bg-bg">
      <Column className="flex h-12 items-center justify-between px-3">
        <nav aria-label={t.nav.label} className="flex gap-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `py-2 text-[13px] font-medium transition-colors ${isActive ? 'text-ink' : 'text-faint hover:text-ink'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="-mr-2 flex items-center">
          <ToolButton label={t.actions.openMenu} aria-haspopup="dialog" onClick={onOpenMenu}>
            <SearchIcon />
            <kbd className="hidden font-sans text-[11px] sm:block">{isApple ? '⌘K' : 'Ctrl K'}</kbd>
          </ToolButton>
          <ToolButton label={theme === 'dark' ? t.actions.toLight : t.actions.toDark} onClick={toggleTheme}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </ToolButton>
          <ToolButton label={t.actions.switchLanguage} onClick={toggleLanguage} className="text-xs font-medium">
            {lang === 'pt' ? 'EN' : 'PT'}
          </ToolButton>
        </div>
      </Column>
      <Rule />
    </header>
  )
}
