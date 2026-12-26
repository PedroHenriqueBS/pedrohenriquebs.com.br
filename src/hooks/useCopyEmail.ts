import { useCallback, useEffect, useState } from 'react'
import { profile } from '../data/profile'

const NOTICE_MS = 2500

/** Copies the email address; `copied` stays true for a moment afterwards. */
export function useCopyEmail() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [copied])

  /** Resolves to whether the browser allowed it. */
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      return true
    } catch {
      return false
    }
  }, [])

  return { copied, copy }
}
