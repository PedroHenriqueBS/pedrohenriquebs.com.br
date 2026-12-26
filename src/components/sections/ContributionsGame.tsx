import { useEffect } from 'react'
import { useBreakout } from '../../hooks/useBreakout'
import { useLanguage } from '../../i18n'
import type { ContributionDay } from '../../lib/contributions'
import { dismissCrew } from '../../lib/crew'
import { Button } from '../ui/Button'

const LIVES = [1, 2, 3]

interface ContributionsGameProps {
  days: readonly ContributionDay[]
  levels: readonly string[]
  onExit: () => void
}

/** The contribution graph as a brick breaker. */
export function ContributionsGame({ days, levels, onExit }: ContributionsGameProps) {
  const { t } = useLanguage()
  const { canvasRef, status, launch, restart, aspectRatio } = useBreakout({ days, levels, onExit })
  const { phase, remaining, lives } = status

  // The ball is the only thing that should move around here.
  useEffect(dismissCrew, [])

  return (
    <div>
      <div className="flex items-end justify-between gap-4 pb-4">
        <div>
          <p className="text-xs text-muted">{t.game.remaining}</p>
          <p className="text-3xl font-medium tracking-tight text-ink tabular-nums">
            {remaining.toLocaleString(t.locale)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span role="img" aria-label={t.game.lives(lives)} className="flex gap-1.5">
            {LIVES.map((life) => (
              <span
                key={life}
                className={`size-2.5 rounded-full border border-ink ${life <= lives ? 'bg-ink' : 'opacity-40'}`}
              />
            ))}
          </span>
          <Button variant="secondary" onClick={onExit} className="h-8! px-3! text-xs!">
            {t.game.exit}
          </Button>
        </div>
      </div>
      <div className="relative">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-label={t.game.label}
          className="block w-full touch-none rounded-sm outline-offset-4"
          style={{ aspectRatio }}
        />
        {phase !== 'playing' && (
          <div
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-[16%] flex flex-col items-center gap-3 px-4 text-center"
          >
            {phase === 'ready' ? (
              <>
                <p className="text-sm text-muted">{t.game.howTo}</p>
                <Button onClick={launch} className="pointer-events-auto">
                  {t.game.launch}
                </Button>
              </>
            ) : (
              <>
                <p className="text-lg font-medium text-ink">{phase === 'won' ? t.game.won : t.game.lost}</p>
                <Button onClick={restart} className="pointer-events-auto">
                  {t.game.again}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
