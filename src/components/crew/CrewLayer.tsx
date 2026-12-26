import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { useLanguage } from '../../i18n'
import { readCheckoutReturn } from '../../lib/checkout'
import { Crew, type CrewProgress } from '../../lib/crew'
import { Button } from '../ui/Button'
import { CheckIcon } from '../ui/icons'
import { crewMembers, type CrewMember } from './members'

const DONE_NOTICE_MS = 2500

/**
 * The home page is only put together once per visit, not on every return to it,
 * and never over the result of a payment.
 */
let homeWasBuilt = readCheckoutReturn() !== null

export function CrewLayer() {
  const { pathname } = useLocation()
  const layerRef = useRef<HTMLDivElement>(null)
  const crewRef = useRef<Crew | null>(null)
  const [progress, setProgress] = useState<CrewProgress | null>(null)

  useLayoutEffect(() => {
    const crew = new Crew({ layer: layerRef.current!, onProgress: setProgress })
    crewRef.current = crew
    return () => crew.destroy()
  }, [])

  // Layout effect: the blocks have to be hidden before the first paint.
  useLayoutEffect(() => {
    if (pathname !== '/' || homeWasBuilt) return
    const crew = crewRef.current
    crew?.build()
    return () => crew?.finish()
  }, [pathname])

  const done = progress?.phase === 'done'
  useEffect(() => {
    if (!done) return
    homeWasBuilt = true
    const timer = setTimeout(() => setProgress(null), DONE_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [done])

  return (
    <>
      <div ref={layerRef} aria-hidden="true" className="crew-layer">
        {crewMembers.map((member) => (
          <Member key={member.name} member={member} />
        ))}
      </div>
      {progress && pathname === '/' && <Status progress={progress} onSkip={() => crewRef.current?.finish()} />}
    </>
  )
}

function Member({ member: { name, color, ink } }: { member: CrewMember }) {
  return (
    <div data-crew-member={color}>
      <div data-crew-selection="" className="crew-selection" style={{ color }}>
        <i />
        <i />
        <i />
        <i />
        <span
          data-crew-size=""
          className="absolute top-full left-1/2 mt-1.5 -translate-x-1/2 rounded-[3px] px-1 text-[10px] leading-4 whitespace-nowrap tabular-nums"
          style={{ background: color, color: ink }}
        />
      </div>
      <div data-crew-cursor="" className="crew-cursor">
        {/* Shifted so the tip of the arrow is the exact position. */}
        <svg width="18" height="18" viewBox="0 0 18 18" className="absolute -top-0.5 -left-0.5 origin-[2px_2px]">
          <path d="M2 2 16 7.5 9.7 9.7 7.5 16Z" fill={color} stroke="var(--bg)" strokeLinejoin="round" />
        </svg>
        <span
          data-crew-label=""
          className="crew-label absolute top-0 left-0 rounded-full px-2 text-[10px] leading-4 font-medium whitespace-nowrap"
          style={{ background: color, color: ink }}
        >
          {name}
        </span>
      </div>
    </div>
  )
}

function Status({ progress, onSkip }: { progress: CrewProgress; onSkip: () => void }) {
  const { t } = useLanguage()
  const label = { building: t.crew.building, waiting: t.crew.waiting, done: t.crew.done }[progress.phase]

  return (
    <div className="fixed inset-x-0 bottom-4 z-20 mx-auto flex h-10 w-fit items-center gap-2.5 rounded-full border border-edge bg-bg px-3 text-xs text-body sm:top-15 sm:right-4 sm:bottom-auto sm:left-auto sm:mx-0">
      <span aria-hidden="true" className="flex -space-x-1">
        {crewMembers.map((member) => (
          <span key={member.name} className="size-3 rounded-full ring-2 ring-bg" style={{ background: member.color }} />
        ))}
      </span>
      {label}
      {progress.phase === 'done' ? (
        <CheckIcon size={14} className="text-accent" />
      ) : (
        <>
          <span className="text-faint tabular-nums">
            {progress.done}/{progress.total}
          </span>
          <Button variant="secondary" onClick={onSkip} className="-mr-1.5 h-7! px-3! text-xs!">
            {t.crew.skip}
          </Button>
        </>
      )}
    </div>
  )
}
