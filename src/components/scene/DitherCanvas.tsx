import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { CELL, paint, type Scene } from '../../lib/dither'
import { useTheme } from '../../theme'

const FRAME_MS = 1000 / 12
/** Moment used for the still frame when motion is reduced. */
const STILL_SECONDS = 2

export interface DitherHandle {
  /** Prints the scene right away, without waiting for the next frame. */
  redraw: () => void
}

interface DitherCanvasProps {
  ref?: Ref<DitherHandle>
  /** Must be referentially stable (module constant or memoized). */
  scene: Scene
  animated?: boolean
  /** Called after each print. Must be stable, like the scene. */
  onDraw?: () => void
  className?: string
}

/** Prints a scene as ordered-dither dots, inked with the element's text color. */
export function DitherCanvas({ ref, scene, animated = false, onDraw, className = '' }: DitherCanvasProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const redrawRef = useRef<(() => void) | null>(null)
  const { theme } = useTheme()

  useImperativeHandle(ref, () => ({ redraw: () => redrawRef.current?.() }), [])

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
      if (!grid.cols || !grid.rows) return
      paint(context, grid, scene(grid, seconds), [red, green, blue])
      onDraw?.()
    }
    const redraw = () => draw(moving ? performance.now() / 1000 : STILL_SECONDS)
    redrawRef.current = redraw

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
      redraw()
    })
    resizeObserver.observe(frame)

    // Only spend frames while the scene is on screen.
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request)
      if (entry.isIntersecting) request = requestAnimationFrame(tick)
    })
    if (moving) visibilityObserver.observe(frame)

    return () => {
      redrawRef.current = null
      cancelAnimationFrame(request)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
    }
  }, [scene, animated, onDraw, theme])

  return (
    <div ref={frameRef} aria-hidden="true" className={`overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block max-w-none [image-rendering:pixelated]" />
    </div>
  )
}
