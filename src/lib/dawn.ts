import fragmentShader from '../shaders/dawn.frag?raw'

const VERTEX_SHADER = 'attribute vec2 corner; void main() { gl_Position = vec4(corner, 0, 1); }'

const HEADER_HEIGHT = 48
/** Side of a dot, in CSS pixels; larger on big screens to keep the work bounded. */
const MIN_DOT = 3
const MAX_DOTS = 140_000
const MOVING_FRAME_MS = 1000 / 40
/** At rest only the stars and the light flicker. */
const RESTING_FRAME_MS = 1000 / 12
/** Screen refreshes slower than this mean the graphics card can't keep up. */
const SLOW_REFRESH_MS = 45
const SLOW_REFRESHES = 8
const MAX_EXTRA_DOT = 3

/** Stretches of the scroll in which each caption shows. */
const MOMENTS: readonly [from: number, to: number][] = [
  [-1, 0.28],
  [0.44, 0.6],
  [0.8, 2],
]

const UNIFORMS = ['size', 'progress', 'time', 'look', 'ink', 'onPaper'] as const

interface DawnOptions {
  canvas: HTMLCanvasElement
  /** Tall element whose scroll drives the story. */
  track: HTMLElement
  /** Shows only the last moment, without following the scroll. */
  still: boolean
  /** Index of the caption to show, or -1 between moments. */
  onMoment: (moment: number) => void
  onUnsupported: () => void
}

/** Draws the scene of `dawn.frag` while it is on screen. */
export class DawnScene {
  private readonly options: DawnOptions
  private readonly events = new AbortController()
  private readonly visibility: IntersectionObserver
  private readonly resize: ResizeObserver
  private gl: WebGLRenderingContext | null = null
  private program: WebGLProgram | null = null
  private compiling: { COMPLETION_STATUS_KHR: number } | null = null
  private uniforms: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {}
  private ink: readonly number[] = [0, 0, 0]
  private onPaper = false
  private progress: number
  private look = { x: 0, y: 0 }
  private lookTarget = { x: 0, y: 0 }
  private moment: number | null = null
  private request = 0
  private lastRefresh = 0
  private lastFrame = 0
  private slowRefreshes = 0
  private extraDot = 0
  private resized = true
  private stale = true

  constructor(options: DawnOptions) {
    this.options = options
    this.progress = options.still ? 1 : 0

    // Preparing the shader takes seconds, so it starts some screens ahead, but
    // never for visitors who don't come near.
    this.visibility = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(this.request)
        if (!entry.isIntersecting) return
        if (!this.program && !this.setUp()) return
        this.request = requestAnimationFrame(this.frame)
      },
      { rootMargin: '250% 0px' },
    )
    this.visibility.observe(options.canvas)
    this.resize = new ResizeObserver(() => {
      this.resized = true
      this.stale = true
    })
    this.resize.observe(options.canvas.parentElement!)

    const { signal } = this.events
    if (!options.still) {
      window.addEventListener('pointermove', this.handlePointer, { passive: true, signal })
    }
    options.canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal })
    options.canvas.addEventListener('webglcontextrestored', () => void this.setUp(), { signal })
  }

  /** Reads the theme's ink again. */
  refreshInk(): void {
    const { canvas } = this.options
    const channels = getComputedStyle(canvas).color.match(/[\d.]+/g) ?? []
    this.ink = channels.slice(0, 3).map((channel) => Number(channel) / 255)
    this.onPaper = document.documentElement.dataset.theme === 'light'
    this.stale = true
  }

  destroy(): void {
    cancelAnimationFrame(this.request)
    this.events.abort()
    this.visibility.disconnect()
    this.resize.disconnect()
  }

  private setUp(): boolean {
    const gl = this.options.canvas.getContext('webgl', { antialias: false, depth: false })
    if (!gl) {
      this.options.onUnsupported()
      return false
    }
    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX_SHADER],
      [gl.FRAGMENT_SHADER, fragmentShader],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    // Where supported, compiles in the background instead of freezing the scroll.
    this.compiling = gl.getExtension('KHR_parallel_shader_compile')
    this.gl = gl
    this.program = program
    this.uniforms = {}
    return true
  }

  /** Whether the program can be used; finishes its setup the first time. */
  private ready(gl: WebGLRenderingContext, program: WebGLProgram): boolean {
    if (this.uniforms.size) return true
    if (this.compiling && !gl.getProgramParameter(program, this.compiling.COMPLETION_STATUS_KHR)) return false
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) this.options.onUnsupported()
      return false
    }

    gl.useProgram(program)
    // One triangle that covers the whole canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, 'corner')
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    for (const name of UNIFORMS) this.uniforms[name] = gl.getUniformLocation(program, name)
    this.refreshInk()
    return true
  }

  /** Resizing clears the canvas, so this runs right before drawing. */
  private fit(): void {
    const { canvas } = this.options
    const { clientWidth: width, clientHeight: height } = canvas.parentElement!
    const dot = Math.max(MIN_DOT, Math.ceil(Math.sqrt((width * height) / MAX_DOTS))) + this.extraDot
    canvas.width = Math.ceil(width / dot)
    canvas.height = Math.ceil(height / dot)
    canvas.style.width = `${canvas.width * dot}px`
    canvas.style.height = `${canvas.height * dot}px`
    this.resized = false
  }

  private readonly handlePointer = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return
    this.lookTarget = {
      x: (event.clientX / window.innerWidth) * 2 - 1,
      y: 1 - (event.clientY / window.innerHeight) * 2,
    }
  }

  /** How far the visitor has scrolled through the story, from 0 to 1. */
  private target({ top, height }: DOMRect): number {
    if (this.options.still) return 1
    const distance = height - this.options.canvas.parentElement!.clientHeight
    return Math.min(1, Math.max(0, (HEADER_HEIGHT - top) / distance))
  }

  private readonly frame = (now: number): void => {
    this.request = requestAnimationFrame(this.frame)
    const { gl, program } = this
    const drawable = gl !== null && program !== null && this.ready(gl, program)

    const track = this.options.track.getBoundingClientRect()
    const visible = track.top < window.innerHeight && track.bottom > 0
    const target = this.target(track)
    const moving =
      Math.abs(target - this.progress) > 0.0004 ||
      Math.hypot(this.lookTarget.x - this.look.x, this.lookTarget.y - this.look.y) > 0.004
    if (visible && moving && drawable) this.watchSpeed(now - this.lastRefresh)
    this.lastRefresh = now

    // Off screen, one drawing is enough to have the scene ready.
    const elapsed = now - this.lastFrame
    const interval = moving ? MOVING_FRAME_MS : RESTING_FRAME_MS
    const due = visible && !this.options.still && elapsed >= interval
    if (!due && !(this.stale && drawable)) return
    this.lastFrame = now

    // The camera glides after the scroll instead of jumping with each wheel notch.
    const follow = 1 - Math.exp(-Math.min(elapsed, 100) / 160)
    this.progress += (target - this.progress) * follow
    this.look.x += (this.lookTarget.x - this.look.x) * follow
    this.look.y += (this.lookTarget.y - this.look.y) * follow

    const moment = MOMENTS.findIndex(([from, to]) => this.progress > from && this.progress < to)
    if (moment !== this.moment) this.options.onMoment(moment)
    this.moment = moment

    if (drawable) this.draw(gl, now / 1000)
  }

  /** Prints larger dots, which are fewer, when the graphics card falls behind. */
  private watchSpeed(sinceLastRefresh: number): void {
    const slow = sinceLastRefresh > SLOW_REFRESH_MS
    this.slowRefreshes = Math.max(0, this.slowRefreshes + (slow ? 1 : -0.25))
    if (this.slowRefreshes < SLOW_REFRESHES || this.extraDot === MAX_EXTRA_DOT) return
    this.slowRefreshes = 0
    this.extraDot += 1
    this.resized = true
    this.stale = true
  }

  private draw(gl: WebGLRenderingContext, seconds: number): void {
    if (this.resized) this.fit()
    const { canvas } = this.options
    const [red, green, blue] = this.ink
    const { uniforms } = this
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uniforms.size!, canvas.width, canvas.height)
    gl.uniform1f(uniforms.progress!, this.progress)
    gl.uniform1f(uniforms.time!, seconds % 3600)
    gl.uniform2f(uniforms.look!, this.look.x, this.look.y)
    gl.uniform3f(uniforms.ink!, red, green, blue)
    gl.uniform1i(uniforms.onPaper!, this.onPaper ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    canvas.style.opacity = '1'
    this.stale = false
  }
}
