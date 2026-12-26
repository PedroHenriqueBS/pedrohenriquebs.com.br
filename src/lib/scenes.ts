import type { Scene } from './dither'

const DAWN = 5.5
const DUSK = 19.8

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

/**
 * Morro Itacolomi and the Gravataí river. The sun crosses the sky according to
 * `hour` (0–24) and gives way to the moon and stars after dusk.
 */
export function gravatai(hour: number): Scene {
  const isDay = hour >= DAWN && hour <= DUSK
  const progress = isDay
    ? (hour - DAWN) / (DUSK - DAWN)
    : ((hour - DUSK + 24) % 24) / (24 - DUSK + DAWN)

  return ({ cols, rows }, seconds) => {
    const horizon = Math.round(rows * 0.68)
    const radius = isDay ? 10 : 7
    const lightX = cols * (0.42 + progress * 0.36)
    const lightY = horizon - 1 - Math.sin(progress * Math.PI) * (horizon - radius - 5)

    return (col, row) => {
      const dx = col - lightX

      if (row >= horizon) {
        const depth = row - horizon
        const spread = 4 + depth * 0.9
        const glint = Math.max(0, 1 - Math.abs(dx + Math.sin(depth * 1.7 + seconds * 1.4) * 2.5) / spread)
        return water(col, depth, seconds) + glint * (isDay ? 0.75 : 0.5)
      }

      const height = horizon - row
      if (height <= land(col)) return 1

      const distance = Math.hypot(dx, row - lightY)
      if (isDay) {
        if (distance < radius) return 1
        if (distance < radius + 2) return 0
        const halo = Math.max(0, 1 - distance / 62)
        return halo * halo * 0.6 + (row / horizon) ** 3 * 0.16
      }

      const shadow = Math.hypot(dx - 4, row - lightY + 2)
      if (distance < radius) return shadow < radius ? 0 : 1
      const star = noise(col, row)
      if (star > 0.994) return Math.sin(seconds * 1.6 + star * 9000) > -0.6 ? 1 : 0
      return (row / horizon) ** 4 * 0.12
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
