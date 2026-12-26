import { useEffect, useState } from 'react'
import { fetchContributionCalendar, type ContributionCalendar } from '../lib/contributions'

type ContributionsState =
  | { status: 'loading' }
  | { status: 'ready'; calendar: ContributionCalendar }
  | { status: 'failed' }

export function useContributions(): ContributionsState {
  const [state, setState] = useState<ContributionsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchContributionCalendar(controller.signal)
      .then((calendar) => setState({ status: 'ready', calendar }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'failed' })
      })
    return () => controller.abort()
  }, [])

  return state
}
