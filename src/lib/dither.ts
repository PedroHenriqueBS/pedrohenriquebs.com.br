/** Side of each printed dot, in CSS pixels. */
export const CELL = 3

/** 8×8 Bayer matrix, normalized to thresholds in (0, 1). */
const BAYER = buildBayer(8)

function buildBayer(size: number): Float32Array {
  const thresholds = new Float32Array(size * size)
  const bits = Math.log2(size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let value = 0
      for (let bit = 0; bit < bits; bit++) {
        const shift = 2 * (bits - 1 - bit)
        const xBit = (x >> bit) & 1
        const yBit = (y >> bit) & 1
        value |= ((xBit ^ yBit) << (shift + 1)) | (yBit << shift)
      }
      thresholds[y * size + x] = (value + 0.5) / (size * size)
    }
  }
  return thresholds
}

export interface Grid {
  cols: number
  rows: number
}

/** Ink density of a cell: 0 is bare paper, 1 is solid ink. */
export type Field = (col: number, row: number) => number

/** Prepares one frame of a scene; `seconds` drives the motion. */
export type Scene = (grid: Grid, seconds: number) => Field

export function paint(
  context: CanvasRenderingContext2D,
  { cols, rows }: Grid,
  field: Field,
  [red, green, blue]: readonly [number, number, number],
): void {
  const image = context.createImageData(cols, rows)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (field(col, row) <= BAYER[(row & 7) * 8 + (col & 7)]) continue
      const offset = (row * cols + col) * 4
      image.data[offset] = red
      image.data[offset + 1] = green
      image.data[offset + 2] = blue
      image.data[offset + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
}
