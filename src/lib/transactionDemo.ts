/**
 * Reduced version of FinDev's stock purchase: three writes that have to happen
 * together. Without a transaction, a crash halfway leaves them half done.
 */
export type Mode = 'safe' | 'unsafe'

const WRITES = ['balance', 'holding', 'trade'] as const
export type Write = (typeof WRITES)[number]
type Step = 'request' | 'begin' | Write | 'commit' | 'response'

const STEPS: Record<Mode, readonly Step[]> = {
  safe: ['request', 'begin', ...WRITES, 'commit', 'response'],
  unsafe: ['request', ...WRITES, 'response'],
}

/** What the server prints at each step. */
const LOG: Record<Step, string> = {
  request: 'POST /portfolio/buy',
  begin: 'BEGIN',
  balance: 'UPDATE account SET balance = balance - 380',
  holding: "INSERT INTO holding VALUES ('PETR4', 10)",
  trade: "INSERT INTO trade VALUES ('BUY', 10, 38)",
  commit: 'COMMIT',
  response: '200 OK',
}

export interface Purchase {
  mode: Mode
  status: 'idle' | 'running' | 'crashed' | 'done'
  /** Index of the current step; -1 before the purchase starts. */
  step: number
}

export type PurchaseAction = { type: 'buy' } | { type: 'advance' } | { type: 'crash' } | { type: 'reset'; mode?: Mode }

export const initialPurchase: Purchase = { mode: 'safe', status: 'idle', step: -1 }

export function purchaseReducer(state: Purchase, action: PurchaseAction): Purchase {
  switch (action.type) {
    case 'buy':
      return { ...state, status: 'running', step: 0 }
    case 'advance': {
      if (state.status !== 'running') return state
      const step = state.step + 1
      return step < STEPS[state.mode].length ? { ...state, step } : { ...state, status: 'done' }
    }
    case 'crash':
      return canCrash(state) ? { ...state, status: 'crashed' } : state
    case 'reset':
      return { mode: action.mode ?? state.mode, status: 'idle', step: -1 }
  }
}

function reached({ mode, step }: Purchase): readonly Step[] {
  return STEPS[mode].slice(0, step + 1)
}

/** Once everything is saved there is nothing left to break. */
export function canCrash(state: Purchase): boolean {
  const steps = reached(state)
  const saved = state.mode === 'safe' ? steps.includes('commit') : steps.includes('trade')
  return state.status === 'running' && !saved
}

/** Where the request is now; null when the crash took it down. */
export function requestPlace({ mode, status, step }: Purchase): 'browser' | 'server' | 'database' | null {
  if (status === 'crashed') return null
  const current = STEPS[mode][step]
  if (status !== 'running' || current === 'response') return 'browser'
  return current === 'request' ? 'server' : 'database'
}

export type WriteState = 'untouched' | 'pending' | 'saved' | 'undone'

export function writeStates(state: Purchase): Record<Write, WriteState> {
  const steps = reached(state)
  const stateOf = (write: Write): WriteState => {
    if (!steps.includes(write)) return 'untouched'
    if (state.mode === 'unsafe' || steps.includes('commit')) return 'saved'
    return state.status === 'crashed' ? 'undone' : 'pending'
  }
  return { balance: stateOf('balance'), holding: stateOf('holding'), trade: stateOf('trade') }
}

export function logLines(state: Purchase): { text: string; tone: 'plain' | 'bad' | 'good' }[] {
  const steps = reached(state)
  const lines = steps.map((step) => ({
    text: LOG[step],
    tone: step === 'commit' || step === 'response' ? ('good' as const) : ('plain' as const),
  }))
  if (state.status !== 'crashed') return lines
  const rollback = steps.includes('begin') ? [{ text: 'ROLLBACK', tone: 'good' as const }] : []
  return [...lines, { text: 'ECONNRESET', tone: 'bad' as const }, ...rollback]
}

export type Outcome = 'done' | 'rolledBack' | 'nothingSaved' | 'moneyLost' | 'historyLost'

export function outcomeOf(state: Purchase): Outcome | null {
  if (state.status === 'done') return 'done'
  if (state.status !== 'crashed') return null
  const { balance, holding } = writeStates(state)
  if (balance === 'untouched') return 'nothingSaved'
  if (state.mode === 'safe') return 'rolledBack'
  return holding === 'saved' ? 'historyLost' : 'moneyLost'
}
