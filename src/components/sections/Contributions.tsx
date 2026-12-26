import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../../data/profile'
import { useContributions } from '../../hooks/useContributions'
import { useGitHubProfile } from '../../hooks/useGitHubProfile'
import { useLanguage } from '../../i18n'
import { formatDay, longestStreak, type ContributionDay } from '../../lib/contributions'
import { Button } from '../ui/Button'
import { ArrowUpRightIcon } from '../ui/icons'
import { ContributionsGame } from './ContributionsGame'

const CELL = 9
const STEP = 12
const LABEL_HEIGHT = 16
const WEEKS = 53
/** Half a year keeps the bricks big enough on phones. */
const PHONE_GAME_WEEKS = 26

const LEVEL_FILL = [
  'var(--surface-hover)',
  'color-mix(in oklab, var(--accent) 30%, var(--surface))',
  'color-mix(in oklab, var(--accent) 52%, var(--surface))',
  'color-mix(in oklab, var(--accent) 76%, var(--surface))',
  'var(--accent)',
]

function Heatmap({ days, label }: { days: readonly ContributionDay[]; label: string }) {
  const { t } = useLanguage()
  const scrollRef = useRef<HTMLDivElement>(null)

  // On phones the year overflows: start at the most recent weeks.
  useEffect(() => {
    const element = scrollRef.current
    if (element) element.scrollLeft = element.scrollWidth
  }, [days])

  const weeks = Math.max(WEEKS, Math.ceil(days.length / 7))
  const width = weeks * STEP - (STEP - CELL)
  // The first full week of each month carries its name; the last two would be cut off.
  const months = days.filter(
    (day, index) => index % 7 === 0 && Number(day.date.slice(8)) <= 7 && index / 7 < weeks - 2,
  )

  return (
    <div ref={scrollRef} className="overflow-x-auto">
      <svg
        role="img"
        aria-label={label}
        viewBox={`0 0 ${width} ${LABEL_HEIGHT + 7 * STEP - (STEP - CELL)}`}
        className="block w-full min-w-[600px]"
      >
        {months.map((day) => (
          <text key={day.date} x={(days.indexOf(day) / 7) * STEP} y={9} className="fill-faint text-[9px]">
            {formatDay(day.date, t.locale, { month: 'short' }).replace('.', '')}
          </text>
        ))}
        {(days.length > 0 ? days : Array.from({ length: WEEKS * 7 }, () => null)).map((day, index) => (
          <rect
            key={day?.date ?? index}
            x={Math.floor(index / 7) * STEP}
            y={LABEL_HEIGHT + (index % 7) * STEP}
            width={CELL}
            height={CELL}
            rx={1.5}
            fill={LEVEL_FILL[day?.level ?? 0]}
          >
            {day && <title>{t.github.day(day.count, formatDay(day.date, t.locale, { dateStyle: 'medium' }))}</title>}
          </rect>
        ))}
      </svg>
    </div>
  )
}

/** The days to play with, always starting on a full week. */
function gameDays(days: readonly ContributionDay[]): readonly ContributionDay[] {
  if (window.innerWidth >= 640) return days
  const thisWeek = days.length % 7 || 7
  return days.slice(-((PHONE_GAME_WEEKS - 1) * 7 + thisWeek))
}

export function Contributions() {
  const { t } = useLanguage()
  const state = useContributions()
  const github = useGitHubProfile()
  const [bricks, setBricks] = useState<readonly ContributionDay[] | null>(null)
  const closeGame = useCallback(() => setBricks(null), [])

  const calendar = state.status === 'ready' ? state.calendar : null
  const total = calendar ? calendar.total.toLocaleString(t.locale) : '–'
  const average = calendar
    ? (calendar.total / calendar.days.length).toLocaleString(t.locale, { maximumFractionDigits: 1 })
    : '–'
  const facts = [
    ...(calendar ? [t.github.streak(longestStreak(calendar.days))] : []),
    t.github.repos(github.publicRepos),
    t.github.followers(github.followers),
    t.github.since(github.memberSince),
  ]

  return (
    <div className="rounded-xl border border-edge bg-surface p-4 sm:p-5">
      {bricks ? (
        <div className="pb-4">
          <ContributionsGame days={bricks} levels={LEVEL_FILL} onExit={closeGame} />
        </div>
      ) : state.status === 'failed' ? (
        <p className="pb-4 text-sm text-muted">
          {t.github.unavailable}{' '}
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-ink underline underline-offset-4"
          >
            {t.github.seeOnGitHub}
          </a>
        </p>
      ) : (
        <>
          <div className="flex items-end justify-between gap-4 pb-4">
            <div>
              <p className="text-xs text-muted">{t.github.contributions}</p>
              <p className="text-3xl font-medium tracking-tight text-ink tabular-nums">{total}</p>
            </div>
            <div className="text-right text-sm">
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-ink"
              >
                @{profile.githubUsername}
                <ArrowUpRightIcon size={12} />
              </a>
              <p className="text-muted">
                <span className="text-ink tabular-nums">{average}</span> {t.github.perDay}
              </p>
            </div>
          </div>
          <Heatmap days={calendar?.days ?? []} label={`${total} ${t.github.contributions}`} />
          <div className="flex min-h-8 items-center justify-between gap-4 pt-3 pb-4">
            <Button
              variant="secondary"
              disabled={!calendar}
              onClick={() => calendar && setBricks(gameDays(calendar.days))}
              className="h-8! px-3! text-xs!"
            >
              {t.game.open}
            </Button>
            <div aria-hidden="true" className="flex items-center gap-1.5 text-[11px] text-faint">
              {t.github.less}
              {LEVEL_FILL.map((fill) => (
                <span key={fill} className="size-2.5 rounded-[2px]" style={{ background: fill }} />
              ))}
              {t.github.more}
            </div>
          </div>
        </>
      )}
      <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-edge pt-3 text-xs text-muted tabular-nums">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </div>
  )
}
