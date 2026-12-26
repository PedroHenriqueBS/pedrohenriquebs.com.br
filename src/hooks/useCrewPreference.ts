import { useCallback, useState } from 'react'

const STORAGE_KEY = 'ph-portfolio-cursors'

function readPreference(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

export interface CrewPreference {
  /** False when the system asks for reduced motion: there is nothing to toggle. */
  available: boolean
  enabled: boolean
  toggle: () => void
}

export function useCrewPreference(): CrewPreference {
  const [available] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [wanted, setWanted] = useState(readPreference)

  const toggle = useCallback(() => {
    const next = !wanted
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    } catch {
      // storage unavailable (private mode) — the choice still applies to this visit
    }
    setWanted(next)
  }, [wanted])

  return { available, enabled: available && wanted, toggle }
}
