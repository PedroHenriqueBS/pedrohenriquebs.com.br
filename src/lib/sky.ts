import type { Grid, Scene } from './dither'
import {
  gravatai,
  hasSet,
  horizonOf,
  lightCenter,
  RIPPLE_SECONDS,
  skyAt,
  skyWithLightAt,
  type Ripple,
  type Sky,
} from './scenes'

const SET_MS = 650
const RISE_MS = 1200
/** Just out of sight, below the horizon. */
const BELOW = -0.35
const MAX_RIPPLES = 10
/** Cells the mouse travels between two ripples. */
const RIPPLE_GAP = 9

interface Motion {
  from: number
  to: number
  start: number
  duration: number
}

/**
 * Banner sky the visitor can grab. It follows the clock until the first touch;
 * when the sun or the moon goes down behind the hills, the other one rises.
 */
export class LivingSky {
  private sky: Sky
  private hour: number
  private grid: Grid = { cols: 0, rows: 0 }
  private readonly ripples: Ripple[] = []
  private motion: Motion | null = null
  private grabOffset = { col: 0, row: 0 }
  /** The light only sets after being seen: at dawn and dusk it starts hidden. */
  private seen = false
  private touched = false

  constructor(hour: number) {
    this.hour = hour
    this.sky = skyAt(hour)
  }

  get isDay(): boolean {
    return this.sky.isDay
  }

  /** Center of the sun or moon, in cells. */
  get light(): { col: number; row: number } {
    return lightCenter(this.sky, this.grid)
  }

  readonly scene: Scene = (grid, seconds) => {
    this.grid = grid
    return gravatai(this.sky, this.ripples)(grid, seconds)
  }

  followClock(hour: number): void {
    this.hour = hour
    if (!this.touched) this.sky = skyAt(hour)
  }

  grab(col: number, row: number): void {
    const light = this.light
    this.grabOffset = { col: light.col - col, row: light.row - row }
    this.motion = null
    this.touched = true
    this.seen = !hasSet(this.sky, this.grid)
  }

  /** Moves the grabbed light. Returns true when it has just gone down. */
  drag(col: number, row: number): boolean {
    this.sky = skyWithLightAt(this.sky, col + this.grabOffset.col, row + this.grabOffset.row, this.grid)
    if (!hasSet(this.sky, this.grid)) this.seen = true
    return this.seen && hasSet(this.sky, this.grid)
  }

  /** Lowers the light on its own, for a tap or the keyboard. */
  lower(): void {
    this.touched = true
    this.motion = { from: this.sky.altitude, to: BELOW, start: performance.now(), duration: SET_MS }
  }

  /** Swaps day and night and brings the other light up. */
  turn(animated: boolean): void {
    const isDay = !this.sky.isDay
    const now = skyAt(this.hour)
    const home = now.isDay === isDay && now.altitude > 0.4 ? now : { isDay, x: 0.62, altitude: 0.85 }
    this.sky = { ...home, altitude: animated ? BELOW : home.altitude }
    this.motion = animated
      ? { from: BELOW, to: home.altitude, start: performance.now(), duration: RISE_MS }
      : null
  }

  /** Starts a ripple where the pointer touches the river. */
  touchWater(col: number, row: number): boolean {
    const depth = row - horizonOf(this.grid)
    if (depth < 0) return false
    const last = this.ripples.at(-1)
    const born = performance.now() / 1000
    const near = last && Math.hypot(col - last.col, (depth - last.depth) * 2.6) < RIPPLE_GAP
    if (near && born - last.born < RIPPLE_SECONDS / 2) return false
    this.ripples.push({ col, depth, born })
    if (this.ripples.length > MAX_RIPPLES) this.ripples.shift()
    return true
  }

  /** Advances the animations: "set" means the light has just gone down by itself. */
  step(now: number): 'moving' | 'set' | 'still' {
    if (this.motion) {
      const { from, to, start, duration } = this.motion
      const progress = Math.min(1, Math.max(0, now - start) / duration)
      const falling = to < from
      const eased = falling ? progress ** 2 : 1 - (1 - progress) ** 3
      this.sky = { ...this.sky, altitude: from + (to - from) * eased }
      if (progress < 1) return 'moving'
      this.motion = null
      if (falling) return 'set'
    }
    const newest = this.ripples.at(-1)
    return newest && now / 1000 - newest.born < RIPPLE_SECONDS ? 'moving' : 'still'
  }
}
