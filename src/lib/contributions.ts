export interface ContributionDay {
  /** ISO date, YYYY-MM-DD. */
  date: string
  count: number
  /** GitHub's own intensity bucket, 0–4. */
  level: number
}

export interface ContributionCalendar {
  total: number
  days: ContributionDay[]
}

export async function fetchContributionCalendar(signal?: AbortSignal): Promise<ContributionCalendar> {
  const response = await fetch('/api/contributions', { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return (await response.json()) as ContributionCalendar
}

export function longestStreak(days: readonly ContributionDay[]): number {
  let longest = 0
  let current = 0
  for (const day of days) {
    current = day.count > 0 ? current + 1 : 0
    longest = Math.max(longest, current)
  }
  return longest
}

/** Dates are plain calendar days: format them in UTC so they never shift. */
export function formatDay(date: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, { ...options, timeZone: 'UTC' })
}
