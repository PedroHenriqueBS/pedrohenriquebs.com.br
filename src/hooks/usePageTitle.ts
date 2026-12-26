import { useEffect } from 'react'
import { profile } from '../data/profile'

/** Sets the tab title; without `title`, uses the site's default. */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${profile.name}` : `${profile.name} · ${profile.role}`
  }, [title])
}
