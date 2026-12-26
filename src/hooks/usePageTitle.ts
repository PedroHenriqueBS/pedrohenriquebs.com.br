import { useEffect } from 'react'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n'

/** Sets the tab title; without `title`, uses the site's default. */
export function usePageTitle(title?: string): void {
  const { resolve } = useLanguage()
  const role = resolve(profile.role)
  useEffect(() => {
    document.title = title ? `${title} · ${profile.name}` : `${profile.name} · ${role}`
  }, [title, role])
}
