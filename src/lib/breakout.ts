import type { ContributionDay } from './contributions'

/** The heatmap's own grid: 9-unit squares every 12 units. */
const CELL = 9
const STEP = 12
const DAYS = 7
const PLAY_HEIGHT = 150
const PADDLE_WIDTH = 96
const PADDLE_HEIGHT = 5
const PADDLE_BOTTOM = 14
const PADDLE_SPEED = 520
const BALL_RADIUS = 3.4
const START_SPEED = 290
const TOP_SPEED = 450
const MAX_BALLS = 24
/** Busy days release one more ball, and so does every nth brick. */
const BONUS_LEVEL = 3
const BONUS_EVERY = 4
const LIVES = 3
/** With this few bricks left, the paddle sends the ball towards them. */
const ENDGAME_BRICKS = 40
/** Longest distance a ball moves at once, so it never skips a brick. */
const MAX_TRAVEL = 2

export const GAME_HEIGHT = DAYS * STEP + PLAY_HEIGHT

export type GamePhase = 'ready' | 'playing' | 'won' | 'lost'

export interface GameStatus {
  phase: GamePhase
  /** Contributions still standing. */
  remaining: number
  lives: number
}

export interface GameColors {
  /** One per contribution level, 0 to 4. */
  levels: readonly string[]
  ball: string
  paddle: string
}

interface Ball {
  x: number
  y: number
  vx: number
  vy: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Brick breaker played on the contribution calendar: each active day is a brick. */
export class Breakout {
  readonly width: number
  private readonly days: readonly ContributionDay[]
  private readonly standing: boolean[]
  private readonly total: number
  private bricks: number
  private balls: Ball[] = []
  private paddle: number
  private status: GameStatus

  constructor(days: readonly ContributionDay[]) {
    this.days = days
    this.standing = days.map((day) => day.count > 0)
    this.bricks = this.standing.filter(Boolean).length
    this.total = this.bricks
    this.width = Math.ceil(days.length / DAYS) * STEP - (STEP - CELL)
    this.paddle = this.width / 2
    this.status = {
      phase: 'ready',
      remaining: days.reduce((sum, day) => sum + day.count, 0),
      lives: LIVES,
    }
  }

  /** Replaced, never changed in place, so it can be compared by reference. */
  get current(): GameStatus {
    return this.status
  }

  launch(): void {
    if (this.status.phase !== 'ready') return
    this.status = { ...this.status, phase: 'playing' }
    this.balls = [this.ball(this.paddle, this.paddleTop - BALL_RADIUS - 1, (Math.random() - 0.5) * 0.9)]
  }

  /** Centers the paddle on `x`, in game units. */
  movePaddle(x: number): void {
    this.paddle = clamp(x, PADDLE_WIDTH / 2, this.width - PADDLE_WIDTH / 2)
  }

  /** Slides the paddle for the keyboard; `direction` is -1 or 1. */
  slidePaddle(direction: number, elapsed: number): void {
    this.movePaddle(this.paddle + direction * PADDLE_SPEED * elapsed)
  }

  update(elapsed: number): void {
    if (this.status.phase !== 'playing') return
    const steps = Math.max(1, Math.ceil((this.speed * elapsed) / MAX_TRAVEL))
    for (let step = 0; step < steps && this.status.phase === 'playing'; step++) {
      // A copy: breaking a brick can add balls.
      for (const ball of [...this.balls]) this.moveBall(ball, elapsed / steps)
      this.balls = this.balls.filter((ball) => ball.y < GAME_HEIGHT + BALL_RADIUS)
      if (this.bricks === 0) this.status = { ...this.status, phase: 'won' }
      else if (this.balls.length === 0) this.loseLife()
    }
  }

  draw(context: CanvasRenderingContext2D, colors: GameColors): void {
    context.clearRect(0, 0, this.width, GAME_HEIGHT)
    this.days.forEach((day, index) => {
      context.fillStyle = colors.levels[this.standing[index] ? day.level : 0]
      context.beginPath()
      context.roundRect(Math.floor(index / DAYS) * STEP, (index % DAYS) * STEP, CELL, CELL, 1.5)
      context.fill()
    })

    context.fillStyle = colors.paddle
    context.beginPath()
    context.roundRect(this.paddle - PADDLE_WIDTH / 2, this.paddleTop, PADDLE_WIDTH, PADDLE_HEIGHT, 2.5)
    context.fill()

    context.fillStyle = colors.ball
    const waiting = { x: this.paddle, y: this.paddleTop - BALL_RADIUS - 1 }
    for (const { x, y } of this.status.phase === 'ready' ? [waiting] : this.balls) {
      context.beginPath()
      context.arc(x, y, BALL_RADIUS, 0, Math.PI * 2)
      context.fill()
    }
  }

  private get paddleTop(): number {
    return GAME_HEIGHT - PADDLE_BOTTOM
  }

  /** Balls speed up as the year is cleared. */
  private get speed(): number {
    return START_SPEED + (TOP_SPEED - START_SPEED) * (1 - this.bricks / this.total)
  }

  /** A ball leaving at `angle` radians from straight up. */
  private ball(x: number, y: number, angle: number): Ball {
    return { x, y, vx: Math.sin(angle), vy: -Math.cos(angle) }
  }

  private moveBall(ball: Ball, elapsed: number): void {
    ball.x += ball.vx * this.speed * elapsed
    ball.y += ball.vy * this.speed * elapsed

    if (ball.x < BALL_RADIUS || ball.x > this.width - BALL_RADIUS) {
      ball.x = clamp(ball.x, BALL_RADIUS, this.width - BALL_RADIUS)
      ball.vx *= -1
    }
    if (ball.y < BALL_RADIUS) {
      ball.y = BALL_RADIUS
      ball.vy = Math.abs(ball.vy)
    }
    this.hitBricks(ball)
    this.hitPaddle(ball)
  }

  private hitPaddle(ball: Ball): void {
    const offset = (ball.x - this.paddle) / (PADDLE_WIDTH / 2)
    const touching = ball.y + BALL_RADIUS >= this.paddleTop && ball.y <= this.paddleTop + PADDLE_HEIGHT
    if (ball.vy <= 0 || !touching || Math.abs(offset) > 1 + BALL_RADIUS / PADDLE_WIDTH) return

    // The edge of the paddle sends the ball further to the side.
    let angle = clamp(offset, -1, 1) * 1.05
    if (this.bricks <= ENDGAME_BRICKS) {
      const target = this.standing.indexOf(true)
      const x = Math.floor(target / DAYS) * STEP + CELL / 2
      const y = (target % DAYS) * STEP + CELL / 2
      angle = clamp(Math.atan2(x - ball.x, ball.y - y), -1.2, 1.2) + (Math.random() - 0.5) * 0.06
    }
    Object.assign(ball, this.ball(ball.x, this.paddleTop - BALL_RADIUS, angle))
  }

  private hitBricks(ball: Ball): void {
    const firstColumn = Math.floor((ball.x - BALL_RADIUS) / STEP)
    const lastColumn = Math.floor((ball.x + BALL_RADIUS) / STEP)
    const firstRow = Math.max(0, Math.floor((ball.y - BALL_RADIUS) / STEP))
    const lastRow = Math.min(DAYS - 1, Math.floor((ball.y + BALL_RADIUS) / STEP))

    for (let column = firstColumn; column <= lastColumn; column++) {
      for (let row = firstRow; row <= lastRow; row++) {
        const index = column * DAYS + row
        if (!this.standing[index]) continue
        const dx = ball.x - clamp(ball.x, column * STEP, column * STEP + CELL)
        const dy = ball.y - clamp(ball.y, row * STEP, row * STEP + CELL)
        if (Math.hypot(dx, dy) > BALL_RADIUS) continue
        // Bounce off the side that was hit, always away from the brick.
        if (Math.abs(dx) > Math.abs(dy)) ball.vx = Math.abs(ball.vx) * Math.sign(dx)
        else ball.vy = Math.abs(ball.vy) * (Math.sign(dy) || -Math.sign(ball.vy))
        this.breakBrick(index)
        return
      }
    }
  }

  private breakBrick(index: number): void {
    const day = this.days[index]
    this.standing[index] = false
    this.bricks--
    this.status = { ...this.status, remaining: this.status.remaining - day.count }
    const bonus = day.level >= BONUS_LEVEL || this.bricks % BONUS_EVERY === 0
    if (bonus && this.balls.length < MAX_BALLS) {
      const x = Math.floor(index / DAYS) * STEP + CELL / 2
      const y = (index % DAYS) * STEP + CELL / 2
      this.balls.push(this.ball(x, y, Math.PI + (Math.random() - 0.5) * 1.4))
    }
  }

  private loseLife(): void {
    const lives = this.status.lives - 1
    this.status = { ...this.status, lives, phase: lives > 0 ? 'ready' : 'lost' }
  }
}
