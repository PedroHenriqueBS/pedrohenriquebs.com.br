import { useEffect, useRef } from 'react'
import { CELL, paint, type Scene } from '../../lib/dither'
import { useTheme } from '../../theme'

const FRAME_MS = 1000 / 12
/** Moment used for the still frame when motion is reduced. */
const STILL_SECONDS = 2

interface DitherCanvasProps {
  /** Must be referentially stable (module constant or memoized). */
  scene: Scene
  animated?: boolean
  className?: string
}

/** Prints a scene as ordered-dither dots, inked with the element's text color. */
export function DitherCanvas({ scene, animated = false, className = '' }: DitherCanvasProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const frame = frameRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!frame || !canvas || !context) return

    const [red = 0, green = 0, blue = 0] = (
      getComputedStyle(canvas).color.match(/[\d.]+/g) ?? []
    ).map(Number)
    const moving = animated && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let request = 0
    let lastFrame = 0

    const draw = (seconds: number) => {
      const grid = { cols: canvas.width, rows: canvas.height }
      if (grid.cols && grid.rows) paint(context, grid, scene(grid, seconds), [red, green, blue])
    }

    const tick = (now: number) => {
      request = requestAnimationFrame(tick)
      if (now - lastFrame < FRAME_MS) return
      lastFrame = now
      draw(now / 1000)
    }

    const resizeObserver = new ResizeObserver(() => {
      const cols = Math.ceil(frame.clientWidth / CELL)
      const rows = Math.ceil(frame.clientHeight / CELL)
      canvas.width = cols
      canvas.height = rows
      canvas.style.width = `${cols * CELL}px`
      canvas.style.height = `${rows * CELL}px`
      draw(moving ? performance.now() / 1000 : STILL_SECONDS)
    })
    resizeObserver.observe(frame)

    // Only spend frames while the scene is on screen.
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request)
      if (entry.isIntersecting) request = requestAnimationFrame(tick)
    })
    if (moving) visibilityObserver.observe(frame)

    return () => {
      cancelAnimationFrame(request)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
    }
  }, [scene, animated, theme])

  return (
    <div ref={frameRef} aria-hidden="true" className={`overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block max-w-none [image-rendering:pixelated]" />
    </div>
  )
}
