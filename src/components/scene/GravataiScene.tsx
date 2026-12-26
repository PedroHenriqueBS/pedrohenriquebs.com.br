import { useMemo } from 'react'
import { useLocalTime } from '../../hooks/useLocalTime'
import { useLanguage } from '../../i18n'
import { gravatai } from '../../lib/scenes'
import { DitherCanvas } from './DitherCanvas'

/** Banner whose sun and moon follow the actual time in Gravataí. */
export function GravataiScene() {
  const { t } = useLanguage()
  const time = useLocalTime()
  const scene = useMemo(() => {
    const [hours, minutes] = time.split(':').map(Number)
    return gravatai(hours + minutes / 60)
  }, [time])

  return (
    <figure>
      <DitherCanvas scene={scene} animated className="h-[216px] text-accent" />
      <figcaption className="flex justify-between pt-2 text-xs text-faint">
        <span>{t.scene.place}</span>
        <time className="tabular-nums">{time}</time>
      </figcaption>
    </figure>
  )
}
