/** Sent to a text block when a cursor starts typing it; `detail` is the duration in ms. */
export const TYPE_EVENT = 'crew:type'

/** Attribute on <html> that hides the blocks still waiting to be built. */
const BUILDING_FLAG = 'crewBuilding'

/** Attribute on <html> that sends the cursors away, whatever the mouse does. */
const OFF_FLAG = 'crewOff'

const HEADER_HEIGHT = 48
const REST_AFTER_MS = 1500
const SCAN_EVERY_MS = 120
const CUP_CELL = 4
/** The arrow is drawn pointing to the upper left. */
const ARROW_HEADING = -135

/** Coffee cup the cursors turn into while the mouse rests. */
const CUP = [
  '..#..#.....',
  '...#..#....',
  '..#..#.....',
  '...........',
  '#########..',
  '##########.',
  '#########.#',
  '#########.#',
  '##########.',
  '.#######...',
  '..#####....',
]

/** Sends the cursors away until the returned function is called. */
export function dismissCrew(): () => void {
  document.documentElement.dataset[OFF_FLAG] = ''
  return () => delete document.documentElement.dataset[OFF_FLAG]
}

export interface CrewProgress {
  phase: 'building' | 'waiting' | 'done'
  done: number
  total: number
}

interface Point {
  x: number
  y: number
}

interface Job {
  element: HTMLElement
  stage: 'approach' | 'build' | 'release'
  /** Where in the block the cursor settles, from 0 to 1. */
  anchor: Point
  since: number
  duration: number
}

interface Worker {
  cursor: HTMLElement
  arrow: SVGElement
  label: HTMLElement
  selection: HTMLElement
  size: HTMLElement
  color: string
  position: Point
  velocity: Point
  angle: number
  stiffness: number
  job: Job | null
}

interface CrewOptions {
  /** Fixed, full-viewport layer holding the rendered cursors. */
  layer: HTMLElement
  onProgress: (progress: CrewProgress) => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Drives the cursors. They build every `[data-build]` block that is on screen,
 * then follow the mouse until scrolling uncovers more blocks.
 */
export class Crew {
  private readonly layer: HTMLElement
  private readonly onProgress: (progress: CrewProgress) => void
  private readonly workers: Worker[]
  private readonly events = new AbortController()
  private readonly mutations: MutationObserver
  private readonly hasMouse = window.matchMedia('(pointer: fine)').matches

  private building = false
  private pointer: Point | null = null
  private movedAt = 0
  private cup: Animation[] | null = null
  private request = 0
  private lastFrame = 0
  private lastScan = 0
  private lastProgress = ''

  constructor({ layer, onProgress }: CrewOptions) {
    this.layer = layer
    this.onProgress = onProgress
    this.workers = [...layer.querySelectorAll<HTMLElement>('[data-crew-member]')].map((member, index) => ({
      cursor: member.querySelector<HTMLElement>('[data-crew-cursor]')!,
      arrow: member.querySelector<SVGElement>('svg')!,
      label: member.querySelector<HTMLElement>('[data-crew-label]')!,
      selection: member.querySelector<HTMLElement>('[data-crew-selection]')!,
      size: member.querySelector<HTMLElement>('[data-crew-size]')!,
      color: member.dataset.crewMember!,
      position: { x: window.innerWidth + 40, y: 80 + index * 24 },
      velocity: { x: 0, y: 0 },
      angle: 0,
      // Uneven springs make them trail the mouse one after the other.
      stiffness: 210 - index * 34,
      job: null,
    }))

    const { signal } = this.events
    window.addEventListener('pointermove', this.handlePointer, { passive: true, signal })
    window.addEventListener('scroll', this.lookUnderMouse, { passive: true, signal })
    window.addEventListener('resize', this.wake, { signal })
    document.documentElement.addEventListener('mouseleave', this.handleLeave, { signal })
    // Keyboard users never land on a block that is still hidden.
    document.addEventListener('focusin', this.handleFocus, { signal })

    // Switching language can replace blocks that were already built.
    this.mutations = new MutationObserver(this.wake)
    this.mutations.observe(document.body, { childList: true, subtree: true })
  }

  /** Hides the page's blocks and starts building them. */
  build(): void {
    this.building = true
    document.documentElement.dataset[BUILDING_FLAG] = ''
    this.wake()
  }

  /** Shows everything at once; the cursors go on following the mouse. */
  finish(): void {
    if (!this.building) return
    this.building = false
    delete document.documentElement.dataset[BUILDING_FLAG]
    for (const worker of this.workers) this.release(worker)
    this.report('done')
    this.lookUnderMouse()
  }

  destroy(): void {
    this.building = false
    delete document.documentElement.dataset[BUILDING_FLAG]
    cancelAnimationFrame(this.request)
    this.events.abort()
    this.mutations.disconnect()
    this.removeCup()
  }

  private readonly wake = (): void => {
    if (this.request) return
    this.lastFrame = performance.now()
    this.request = requestAnimationFrame(this.frame)
  }

  private readonly handlePointer = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return
    if (OFF_FLAG in document.documentElement.dataset) {
      if (this.pointer) this.handleLeave()
      return
    }
    // The browser also reports a still mouse when the page moves under it.
    if (this.pointer?.x === event.clientX && this.pointer.y === event.clientY) return
    this.movedAt = performance.now()
    this.stepAside(event.target)
    this.pointer = { x: event.clientX, y: event.clientY }
    this.dissolveCup()
    this.wake()
  }

  /** For when what is under a still mouse may have changed. */
  private readonly lookUnderMouse = (): void => {
    if (this.pointer) this.stepAside(document.elementFromPoint(this.pointer.x, this.pointer.y))
    this.wake()
  }

  /** Hides the cursors where they would cover what the visitor is using or looking at. */
  private stepAside(under: EventTarget | null): void {
    const busyArea = under instanceof Element && under.closest('header, input, dialog, [data-crew-quiet]')
    this.layer.toggleAttribute('data-crew-away', Boolean(busyArea) && !this.building)
  }

  private readonly handleLeave = (): void => {
    this.pointer = null
    this.removeCup()
    this.wake()
  }

  private readonly handleFocus = (event: FocusEvent): void => {
    if (!(event.target instanceof Element)) return
    const block = event.target.closest<HTMLElement>('[data-build=""]')
    if (block) block.dataset.build = 'done'
  }

  private readonly frame = (now: number): void => {
    // Steps are capped so a background tab does not come back with a jump.
    const elapsed = clamp((now - this.lastFrame) / 1000, 0.001, 0.032)
    this.lastFrame = now
    this.request = 0

    if (this.building) this.assign(now)
    const working = this.workers.some((worker) => worker.job)
    const resting = !working && this.pointer !== null && now - this.movedAt > REST_AFTER_MS
    if (resting && !this.cup) this.formCup()

    let settled = true
    this.workers.forEach((worker, index) => {
      const target = worker.job ? this.work(worker, worker.job, now) : this.follow(index, working)
      if (target) settled = this.move(worker, target, elapsed) && settled
      const visible = target !== null && !this.cup
      worker.cursor.style.opacity = visible ? '1' : '0'
      this.aim(worker, !worker.job && !working)
      this.placeLabel(worker, index)
    })

    // Sleep once nothing is left to animate; any event wakes the loop up.
    const idle = !working && settled && (resting || !this.pointer)
    if (!idle && !this.request) this.request = requestAnimationFrame(this.frame)
  }

  /** Hands the next blocks on screen to the free cursors. */
  private assign(now: number): void {
    if (now - this.lastScan < SCAN_EVERY_MS && this.lastScan > 0) return
    this.lastScan = now

    const taken = new Set(this.workers.map((worker) => worker.job?.element))
    const queue: HTMLElement[] = []
    let below = 0
    for (const element of document.querySelectorAll<HTMLElement>('[data-build=""]')) {
      if (taken.has(element)) continue
      const { top, bottom } = element.getBoundingClientRect()
      // Whatever a fast scroll left behind is simply ready when the visitor returns.
      if (bottom <= HEADER_HEIGHT) element.dataset.build = 'done'
      else if (top < window.innerHeight - 32) queue.push(element)
      else below++
    }
    const pending = queue.length + below

    // Hurry up when a fast scroll uncovers many blocks at once.
    const duration = queue.length > 6 ? 130 : 260
    for (const worker of this.workers) {
      if (worker.job) continue
      const element = queue.shift()
      if (!element) break
      worker.job = {
        element,
        stage: 'approach',
        anchor: { x: 0.3 + Math.random() * 0.4, y: 0.35 + Math.random() * 0.3 },
        since: now,
        duration,
      }
    }

    const working = this.workers.some((worker) => worker.job)
    if (pending === 0 && !working) this.finish()
    else this.report(working ? 'building' : 'waiting')
  }

  /** Advances a job and returns where its cursor should be. */
  private work(worker: Worker, job: Job, now: number): Point | null {
    const { element } = job
    if (!element.isConnected) {
      this.release(worker)
      return worker.position
    }

    const rect = element.getBoundingClientRect()
    const target = {
      x: rect.left + Math.min(rect.width, 420) * job.anchor.x,
      y: rect.top + Math.min(rect.height, 260) * job.anchor.y,
    }
    const age = now - job.since

    if (job.stage === 'approach') {
      const distance = Math.hypot(target.x - worker.position.x, target.y - worker.position.y)
      if (distance > 24 && age < 700) return target
      job.stage = 'build'
      job.since = now
      worker.size.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`
      worker.selection.style.opacity = '1'
      const letters = Number(element.dataset.buildText)
      if (letters) {
        job.duration = clamp(letters * 11, 280, 1000)
        element.dataset.build = 'done'
        element.dispatchEvent(new CustomEvent(TYPE_EVENT, { detail: job.duration }))
      } else {
        element.dataset.build = 'building'
      }
    } else if (job.stage === 'build' && age > job.duration) {
      element.dataset.build = 'done'
      job.stage = 'release'
      job.since = now
    } else if (job.stage === 'release' && age > 110) {
      this.release(worker)
      this.lastScan = 0
    }

    const { style } = worker.selection
    style.transform = `translate(${rect.left - 3}px, ${rect.top - 3}px)`
    style.width = `${rect.width + 6}px`
    style.height = `${rect.height + 6}px`
    return target
  }

  private release(worker: Worker): void {
    worker.job = null
    worker.selection.style.opacity = '0'
  }

  /** Names of cursors circling the mouse open outwards, so none lands on top of it. */
  private placeLabel(worker: Worker, index: number): void {
    const circling = !worker.job && this.pointer !== null
    const angle = this.slotAngle(index)
    const x = circling && Math.cos(angle) < 0 ? 'calc(-100% - 10px)' : '12px'
    const y = circling && Math.sin(angle) < 0 ? 'calc(-100% - 10px)' : '14px'
    worker.label.style.translate = `${x} ${y}`
  }

  /** Place of a cursor in the circle around the mouse, one per quadrant. */
  private slotAngle(index: number): number {
    return (index / this.workers.length) * Math.PI * 2 + 0.6
  }

  /** Free cursors circle the mouse; without one they leave the scene. */
  private follow(index: number, working: boolean): Point | null {
    if (!this.hasMouse || !this.pointer) return working ? this.workers[index].position : null
    const angle = this.slotAngle(index)
    const radius = index % 2 === 0 ? 26 : 32
    return {
      x: this.pointer.x + Math.cos(angle) * radius,
      y: this.pointer.y + Math.sin(angle) * radius,
    }
  }

  /** Damped spring towards the target. Returns whether it has settled. */
  private move(worker: Worker, target: Point, elapsed: number): boolean {
    const { position, velocity, stiffness } = worker
    const damping = 2 * Math.sqrt(stiffness) * 0.82
    for (const axis of ['x', 'y'] as const) {
      velocity[axis] += ((target[axis] - position[axis]) * stiffness - velocity[axis] * damping) * elapsed
      position[axis] += velocity[axis] * elapsed
    }
    worker.cursor.style.transform = `translate(${position.x}px, ${position.y}px)`
    const distance = Math.hypot(target.x - position.x, target.y - position.y)
    return distance < 0.5 && Math.hypot(velocity.x, velocity.y) < 4
  }

  /** Turns the arrow to the mouse, or back upright while working. */
  private aim(worker: Worker, atPointer: boolean): void {
    let target = 0
    if (atPointer && this.pointer) {
      const { x, y } = worker.position
      target = (Math.atan2(this.pointer.y - y, this.pointer.x - x) * 180) / Math.PI - ARROW_HEADING
    }
    // Shortest way round, so it never spins a full turn.
    const difference = ((((target - worker.angle) % 360) + 540) % 360) - 180
    worker.angle += difference * 0.25
    worker.arrow.style.transform = `rotate(${worker.angle}deg)`
  }

  /** Breaks the cursors into pixels that gather as a coffee cup by the mouse. */
  private formCup(): void {
    if (!this.pointer) return
    const width = CUP[0].length * CUP_CELL
    const height = CUP.length * CUP_CELL
    const { x: mouseX, y: mouseY } = this.pointer
    // Beside the mouse, on whichever side has room for it.
    const left = Math.round(mouseX + 26 + width > window.innerWidth ? mouseX - 12 - width : mouseX + 18)
    const top = Math.round(mouseY + 28 + height > window.innerHeight ? mouseY - 12 - height : mouseY + 20)

    this.cup = []
    CUP.forEach((line, row) => {
      ;[...line].forEach((cell, col) => {
        if (cell !== '#') return
        const x = left + col * CUP_CELL
        const y = top + row * CUP_CELL
        const source = this.workers[(row * 3 + col) % this.workers.length]
        const pixel = document.createElement('span')
        pixel.className = 'crew-pixel'
        pixel.style.cssText = `left:${x}px;top:${y}px;width:${CUP_CELL}px;height:${CUP_CELL}px`
        this.layer.append(pixel)
        const animation = pixel.animate(
          [
            {
              transform: `translate(${source.position.x - x}px, ${source.position.y - y}px) scale(0.4)`,
              backgroundColor: source.color,
              opacity: 0,
            },
            { opacity: 1, offset: 0.25 },
            { transform: 'none', opacity: 1 },
          ],
          {
            duration: 520 + Math.random() * 160,
            delay: (CUP.length - row) * 22 + Math.random() * 60,
            easing: 'cubic-bezier(0.3, 1.2, 0.4, 1)',
            fill: 'both',
          },
        )
        this.cup!.push(animation)
      })
    })
  }

  /** Plays the cup backwards, returning each pixel to its cursor. */
  private dissolveCup(): void {
    if (!this.cup) return
    for (const animation of this.cup) {
      animation.onfinish = () => {
        const { effect } = animation
        if (effect instanceof KeyframeEffect) effect.target?.remove()
      }
      animation.playbackRate = -2.5
      animation.play()
    }
    this.cup = null
  }

  private removeCup(): void {
    this.cup = null
    for (const pixel of this.layer.querySelectorAll('.crew-pixel')) pixel.remove()
  }

  private report(phase: CrewProgress['phase']): void {
    const total = document.querySelectorAll('[data-build]').length
    const waiting = document.querySelectorAll('[data-build=""]').length
    const done = phase === 'done' ? total : total - waiting
    const key = `${phase}-${done}-${total}`
    if (key === this.lastProgress) return
    this.lastProgress = key
    this.onProgress({ phase, done, total })
  }
}
