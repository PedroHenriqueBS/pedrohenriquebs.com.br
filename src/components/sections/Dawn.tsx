import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n'
import { DawnScene } from '../../lib/dawn'
import { useTheme } from '../../theme'
import { Rule } from '../layout/Frame'

/** Closes the home page: scrolling goes from the cross, on Friday, to the empty tomb, on Sunday. */
export function Dawn() {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const trackRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<DawnScene | null>(null)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [supported, setSupported] = useState(true)
  const [moment, setMoment] = useState(0)
  const last = t.dawn.moments.length - 1
  const shown = still || !supported ? last : moment

  useEffect(() => {
    if (!supported) return
    const scene = new DawnScene({
      canvas: canvasRef.current!,
      track: trackRef.current!,
      still,
      onMoment: setMoment,
      onUnsupported: () => setSupported(false),
    })
    sceneRef.current = scene
    return () => scene.destroy()
  }, [still, supported])

  useEffect(() => sceneRef.current?.refreshInk(), [theme])

  return (
    <>
      <section
        ref={trackRef}
        id="domingo"
        aria-label={t.dawn.label}
        data-crew-quiet=""
        className={`relative ${still || !supported ? '' : 'h-[400svh]'}`}
      >
        <div className={`sticky top-12 overflow-hidden ${supported ? 'h-[calc(100svh-3rem)]' : 'h-60'}`}>
          {supported && (
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={t.dawn.scene}
              className="block max-w-none text-accent opacity-0 transition-opacity duration-1000 [image-rendering:pixelated]"
            />
          )}
          {t.dawn.moments.map(({ day, text, source }, index) => (
            <figure
              key={day}
              className={`absolute inset-x-4 bottom-[8%] mx-auto w-fit max-w-[26rem] bg-bg px-5 py-4 text-center transition-opacity duration-700 short:bottom-2 short:max-w-none short:py-2 ${
                index === shown ? '' : 'opacity-0'
              }`}
            >
              <figcaption className="text-xs text-muted">{day}</figcaption>
              <blockquote className="pt-1 text-xl leading-snug font-medium tracking-tight text-balance text-ink sm:text-2xl short:pt-0 short:text-base">
                {text}
              </blockquote>
              {source && <cite className="block pt-1.5 text-xs text-muted not-italic short:pt-0">{source}</cite>}
            </figure>
          ))}
        </div>
      </section>
      <Rule />
    </>
  )
}
