import { useCallback, useEffect, useRef, useState } from 'react'
import { Breakout, GAME_HEIGHT, type GameStatus } from '../lib/breakout'
import type { ContributionDay } from '../lib/contributions'
import { useTheme } from '../theme'

const MAX_FRAME_SECONDS = 0.032
const SLIDE: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

interface BreakoutOptions {
  days: readonly ContributionDay[]
  /** CSS colors of the contribution levels, 0 to 4. */
  levels: readonly string[]
  onExit: () => void
}

/** Runs the brick breaker on a canvas, with mouse, touch or keyboard. */
export function useBreakout({ days, levels, onExit }: BreakoutOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const [game, setGame] = useState(() => new Breakout(days))
  const [status, setStatus] = useState<GameStatus>(() => game.current)

  const launch = useCallback(() => {
    game.launch()
    setStatus(game.current)
  }, [game])

  const restart = useCallback(() => {
    const next = new Breakout(days)
    setGame(next)
    setStatus(next.current)
    canvasRef.current?.focus()
  }, [days])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    // Lets the browser turn the theme's variables into plain colors.
    const color = (value: string) => {
      canvas.style.color = value
      return getComputedStyle(canvas).color
    }
    const colors = { levels: levels.map(color), ball: color('var(--ink)'), paddle: color('var(--ink)') }
    const events = new AbortController()
    const { signal } = events
    let scale = 1
    let direction = 0
    let visible = true
    let request = 0
    let last = performance.now()

    const resize = new ResizeObserver(() => {
      scale = canvas.clientWidth / game.width
      canvas.width = Math.round(canvas.clientWidth * window.devicePixelRatio)
      canvas.height = Math.round(canvas.clientWidth * (GAME_HEIGHT / game.width) * window.devicePixelRatio)
    })
    resize.observe(canvas)
    // Scrolled out of sight, the game waits.
    const visibility = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    visibility.observe(canvas)

    const frame = (now: number) => {
      request = requestAnimationFrame(frame)
      const elapsed = Math.min(MAX_FRAME_SECONDS, Math.max(0, now - last) / 1000)
      last = now
      if (!visible) return
      if (direction) game.slidePaddle(direction, elapsed)
      game.update(elapsed)
      const zoom = canvas.width / game.width
      context.setTransform(zoom, 0, 0, zoom, 0, 0)
      game.draw(context, colors)
      setStatus(game.current)
    }
    request = requestAnimationFrame(frame)

    const follow = (event: PointerEvent) => game.movePaddle((event.clientX - canvas.getBoundingClientRect().left) / scale)
    // On the window, so the paddle keeps up when the mouse slips off the canvas.
    window.addEventListener('pointermove', follow, { passive: true, signal })
    canvas.addEventListener('pointerdown', follow, { signal })
    canvas.addEventListener('click', launch, { signal })
    canvas.addEventListener('blur', () => (direction = 0), { signal })
    canvas.addEventListener(
      'keydown',
      (event) => {
        if (event.key in SLIDE) direction = SLIDE[event.key]
        else if (event.key === ' ' || event.key === 'Enter') launch()
        else if (event.key === 'Escape') onExit()
        else return
        event.preventDefault()
      },
      { signal },
    )
    canvas.addEventListener('keyup', (event) => {
      if (SLIDE[event.key] === direction) direction = 0
    }, { signal })

    return () => {
      cancelAnimationFrame(request)
      events.abort()
      resize.disconnect()
      visibility.disconnect()
    }
  }, [game, levels, theme, launch, onExit])

  // The keyboard works right away, without having to click first.
  useEffect(() => canvasRef.current?.focus({ preventScroll: true }), [])

  return { canvasRef, status, launch, restart, aspectRatio: `${game.width} / ${GAME_HEIGHT}` }
}
