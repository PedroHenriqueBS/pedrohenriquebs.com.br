import type { Grid, Scene } from './dither'

const DAWN = 5.5
const DUSK = 19.8

/** Where the sun or the moon is. */
export interface Sky {
  isDay: boolean
  /** From 0 (left edge) to 1 (right edge). */
  x: number
  /** From 0 (on the horizon) to 1 (highest point); negative is below the horizon. */
  altitude: number
}

/** Ring spreading over the river. `born` is in seconds, on the performance clock. */
export interface Ripple {
  col: number
  depth: number
  born: number
}

export const RIPPLE_SECONDS = 1.6

/** Stable pseudo-random value in [0, 1) for a cell. */
function noise(x: number, y: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return value - Math.floor(value)
}

/** Rounded hill of `height` cells centered on `center`. */
function hill(col: number, center: number, width: number, height: number): number {
  return height * Math.exp(-(((col - center) / width) ** 2))
}

/** Height, in cells, of the land behind the river. */
function land(col: number): number {
  // Morro Itacolomi: a broad slope with a rocky, uneven summit.
  const slope = Math.max(hill(col, 46, 27, 22), hill(col, 16, 20, 11), hill(col, 84, 22, 8))
  const summit = col >= 39 && col <= 52 ? 4 + Math.floor(noise(Math.floor(col / 3), 5) * 4) : 0
  const farHills = 2.5 + Math.sin(col * 0.045) * 1.6 + Math.sin(col * 0.11 + 2) * 0.9
  return Math.max(slope + summit, farHills, 1)
}

function water(col: number, depth: number, seconds: number): number {
  const wave =
    Math.sin(col * 0.16 + depth * 1.15 + seconds * 0.9) +
    Math.sin(col * 0.07 - depth * 0.8 - seconds * 0.6)
  return 0.2 + wave * 0.1
}

/** Sun or moon for a time of day, from 0 to 24. */
export function skyAt(hour: number): Sky {
  const isDay = hour >= DAWN && hour <= DUSK
  const progress = isDay ? (hour - DAWN) / (DUSK - DAWN) : ((hour - DUSK + 24) % 24) / (24 - DUSK + DAWN)
  return { isDay, x: 0.42 + progress * 0.36, altitude: Math.sin(progress * Math.PI) }
}

export function horizonOf({ rows }: Grid): number {
  return Math.round(rows * 0.68)
}

function lightRadius({ isDay }: Sky): number {
  return isDay ? 10 : 7
}

/** Rows between the horizon and the highest point the light reaches. */
function climb(sky: Sky, grid: Grid): number {
  return horizonOf(grid) - lightRadius(sky) - 5
}

/** Center of the sun or moon, in cells. */
export function lightCenter(sky: Sky, grid: Grid): { col: number; row: number } {
  return { col: grid.cols * sky.x, row: horizonOf(grid) - 1 - sky.altitude * climb(sky, grid) }
}

/** The sky with its light moved to a cell: the inverse of `lightCenter`. */
export function skyWithLightAt(sky: Sky, col: number, row: number, grid: Grid): Sky {
  const altitude = (horizonOf(grid) - 1 - row) / climb(sky, grid)
  return {
    isDay: sky.isDay,
    x: Math.min(0.97, Math.max(0.03, col / grid.cols)),
    altitude: Math.min(1, Math.max(-0.35, altitude)),
  }
}

/** Whether the hills cover the sun or moon completely. */
export function hasSet(sky: Sky, grid: Grid): boolean {
  const { col, row } = lightCenter(sky, grid)
  const radius = lightRadius(sky)
  return [-0.6, 0, 0.6].every((side) => {
    const top = row - radius * Math.sqrt(1 - side * side)
    return top >= horizonOf(grid) - land(col + side * radius) - 1
  })
}

/** Morro Itacolomi and the Gravataí river, under the given sky. */
export function gravatai(sky: Sky, ripples: readonly Ripple[] = []): Scene {
  return (grid, seconds) => {
    const { isDay, altitude } = sky
    const horizon = horizonOf(grid)
    const radius = lightRadius(sky)
    const { col: lightX, row: lightY } = lightCenter(sky, grid)
    // The lower the light, the heavier the haze over the hills.
    const haze = (isDay ? 0.16 : 0.12) + (1 - Math.min(1, Math.max(0, altitude))) * (isDay ? 0.34 : 0.1)
    const shine = Math.min(1, Math.max(0, 1 + altitude * 3)) * (isDay ? 0.75 : 0.5)
    const now = performance.now() / 1000

    return (col, row) => {
      const dx = col - lightX

      if (row >= horizon) {
        const depth = row - horizon
        const spread = 4 + depth * 0.9
        const glint = Math.max(0, 1 - Math.abs(dx + Math.sin(depth * 1.7 + seconds * 1.4) * 2.5) / spread)
        let rings = 0
        for (const ripple of ripples) {
          const age = (now - ripple.born) / RIPPLE_SECONDS
          if (age < 0 || age > 1) continue
          // Seen at a low angle, circles on the water are flat ellipses.
          const distance = Math.hypot(col - ripple.col, (depth - ripple.depth) * 2.6)
          rings += Math.exp(-(((distance - age * 34) / 2.2) ** 2)) * (1 - age)
        }
        return water(col, depth, seconds) + glint * shine + rings * 0.8
      }

      const height = horizon - row
      if (height <= land(col)) return 1

      const distance = Math.hypot(dx, row - lightY)
      if (isDay) {
        if (distance < radius) return 1
        if (distance < radius + 2) return 0
        const halo = Math.max(0, 1 - distance / 62)
        return halo * halo * 0.6 + (row / horizon) ** 3 * haze
      }

      const shadow = Math.hypot(dx - 4, row - lightY + 2)
      if (distance < radius) return shadow < radius ? 0 : 1
      const star = noise(col, row)
      if (star > 0.994) return Math.sin(seconds * 1.6 + star * 9000) > -0.6 ? 1 : 0
      return (row / horizon) ** 4 * haze
    }
  }
}

/** Only the water, fading in from the top: closes the page. */
export const lake: Scene = ({ rows }, seconds) => (col, row) => {
  const surface = 4 + Math.sin(col * 0.05 + seconds * 0.35) * 2 + Math.sin(col * 0.021 - seconds * 0.2) * 2
  if (row < surface) return 0
  return water(col, row, seconds) + (row / rows) * 0.42
}

/** Three columns of order tickets: cover for WaiterApp, which has no screenshot. */
export const orderBoard: Scene = ({ cols, rows }) => {
  const tickets = [3, 2, 1]
  const width = 26
  const gap = 5
  const boardWidth = width * 3 + gap * 2
  const boardHeight = 39
  // Whole-number zoom keeps the outlines crisp at any size.
  const zoom = Math.max(1, Math.floor(Math.min(cols / (boardWidth + 4), rows / (boardHeight + 4))))
  const left = Math.floor((cols - boardWidth * zoom) / 2)
  const top = Math.floor((rows - boardHeight * zoom) / 2)

  return (col, row) => {
    const boardX = Math.floor((col - left) / zoom)
    const y = Math.floor((row - top) / zoom)
    const column = Math.floor(boardX / (width + gap))
    const x = boardX - column * (width + gap)
    if (column < 0 || column > 2 || x >= width || y < 0 || y >= boardHeight) return 0.08
    if (y < 3) return x < width * 0.6 ? 1 : 0
    const slot = Math.floor((y - 6) / 11)
    const inner = y - 6 - slot * 11
    if (y < 6 || slot >= tickets[column] || inner >= 9) return 0
    const border = inner === 0 || inner === 8 || x === 0 || x === width - 1
    const text = (inner === 3 && x > 2 && x < width * 0.6) || (inner === 5 && x > 2 && x < width * 0.4)
    return border || text ? 1 : 0.2 * column
  }
}
