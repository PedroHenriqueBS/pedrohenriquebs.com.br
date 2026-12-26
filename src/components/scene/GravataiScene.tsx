import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { useLocalTime } from '../../hooks/useLocalTime'
import { useLanguage } from '../../i18n'
import { CELL } from '../../lib/dither'
import { skyAt } from '../../lib/scenes'
import { LivingSky } from '../../lib/sky'
import { useTheme } from '../../theme'
import { DitherCanvas, type DitherHandle } from './DitherCanvas'

const HANDLE_SIZE = 64
/** Movement, in pixels, that tells a drag from a tap. */
const DRAG_THRESHOLD = 4

function toHour(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours + minutes / 60
}

function prefersStill(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Banner whose sun and moon follow the actual time in Gravataí. Dragging the
 * light down behind the hills turns day into night, and the theme with it.
 */
export function GravataiScene() {
  const { t } = useLanguage()
  const { change: changeTheme } = useTheme()
  const time = useLocalTime()
  const [sky] = useState(() => new LivingSky(toHour(time)))
  /** Day or night as the visitor left it; until the first touch the clock decides. */
  const [chosen, setChosen] = useState<boolean | null>(null)
  const isDay = chosen ?? skyAt(toHour(time)).isDay
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<DitherHandle>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  const requestRef = useRef(0)
  const dragRef = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  /** Swallows the click the browser sends after a drag. */
  const draggedRef = useRef(false)

  useEffect(() => {
    sky.followClock(toHour(time))
    canvasRef.current?.redraw()
  }, [sky, time])

  useEffect(() => () => cancelAnimationFrame(requestRef.current), [])

  const placeHandle = useCallback(() => {
    const { col, row } = sky.light
    const x = col * CELL - HANDLE_SIZE / 2
    const y = row * CELL - HANDLE_SIZE / 2
    if (handleRef.current) handleRef.current.style.transform = `translate(${x}px, ${y}px)`
  }, [sky])

  const turn = useCallback(() => {
    dragRef.current = null
    sky.turn(!prefersStill())
    setChosen(sky.isDay)
    changeTheme(sky.isDay ? 'light' : 'dark')
  }, [sky, changeTheme])

  /** Redraws at full speed while something moves; at rest the canvas keeps its slower pace. */
  const animate = useCallback(() => {
    if (requestRef.current) return
    const frame = (now: number) => {
      const state = sky.step(now)
      if (state === 'set') turn()
      canvasRef.current?.redraw()
      requestRef.current = state === 'still' && !dragRef.current ? 0 : requestAnimationFrame(frame)
    }
    requestRef.current = requestAnimationFrame(frame)
  }, [sky, turn])

  const cellAt = (event: PointerEvent): [number, number] => {
    const { left, top } = frameRef.current!.getBoundingClientRect()
    return [(event.clientX - left) / CELL, (event.clientY - top) / CELL]
  }

  const handleGrab = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY, moved: false }
    draggedRef.current = false
    sky.grab(...cellAt(event))
    setChosen(sky.isDay)
  }

  const handleDrag = (event: PointerEvent) => {
    const drag = dragRef.current
    if (!drag) return
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < DRAG_THRESHOLD) return
    drag.moved = true
    draggedRef.current = true
    if (sky.drag(...cellAt(event))) turn()
    animate()
  }

  const handleRelease = () => {
    dragRef.current = null
  }

  const handleClick = () => {
    if (draggedRef.current) {
      draggedRef.current = false
      return
    }
    if (prefersStill()) turn()
    else sky.lower()
    animate()
  }

  const handleWater = (event: PointerEvent) => {
    if (!dragRef.current && !prefersStill() && sky.touchWater(...cellAt(event))) animate()
  }

  return (
    <figure>
      <div
        ref={frameRef}
        className="relative overflow-hidden"
        onPointerMove={handleWater}
        onPointerDown={handleWater}
      >
        <DitherCanvas
          ref={canvasRef}
          scene={sky.scene}
          animated
          onDraw={placeHandle}
          className="h-[216px] text-accent"
        />
        <button
          ref={handleRef}
          type="button"
          data-crew-quiet=""
          aria-label={isDay ? t.scene.lowerSun : t.scene.lowerMoon}
          onPointerDown={handleGrab}
          onPointerMove={handleDrag}
          onPointerUp={handleRelease}
          onPointerCancel={handleRelease}
          onClick={handleClick}
          className="absolute top-0 left-0 cursor-grab! touch-none rounded-full select-none focus-visible:-outline-offset-2 active:cursor-grabbing!"
          style={{ width: HANDLE_SIZE, height: HANDLE_SIZE }}
        />
      </div>
      <figcaption className="flex justify-between gap-3 pt-2 text-xs text-faint">
        <span>{t.scene.place}</span>
        <span aria-hidden="true">{isDay ? t.scene.dragSun : t.scene.dragMoon}</span>
        <time className="tabular-nums">{time}</time>
      </figcaption>
    </figure>
  )
}
