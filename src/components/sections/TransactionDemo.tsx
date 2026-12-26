import { useEffect, useReducer } from 'react'
import { useLanguage } from '../../i18n'
import { formatBRL } from '../../lib/format'
import {
  canCrash,
  initialPurchase,
  logLines,
  outcomeOf,
  purchaseReducer,
  requestPlace,
  writeStates,
  type Mode,
  type Purchase,
  type Write,
  type WriteState,
} from '../../lib/transactionDemo'
import { Build } from '../crew/Build'
import { Section } from '../layout/Section'
import { Button } from '../ui/Button'
import { ArrowUpRightIcon } from '../ui/icons'

/** Slow enough to press the button halfway through. */
const STEP_MS = 1100
const SOURCE_URL =
  'https://github.com/PedroHenriqueBS/finances/blob/044253531fc80010bff9402974909a3365fa4b79/server/src/portfolio/portfolio.service.ts#L91-L141'

const MODES: readonly Mode[] = ['safe', 'unsafe']
const PLACES = ['browser', 'server', 'database'] as const
const STACK = { browser: 'React', server: 'NestJS', database: 'PostgreSQL' }
const POSITION = { browser: 'left-0', server: 'left-1/2', database: 'left-full' }

const TAG_STYLE: Record<WriteState, string> = {
  untouched: 'invisible',
  pending: 'border border-dashed border-muted text-muted',
  saved: 'bg-accent text-on-accent',
  undone: 'border border-edge text-muted line-through',
}
const TONE_STYLE = { plain: 'text-body', bad: 'text-danger', good: 'text-accent' }

/** Path of the request, with a dot showing where it is. */
function Track({ purchase }: { purchase: Purchase }) {
  const { t } = useLanguage()
  const place = requestPlace(purchase)
  const crashed = purchase.status === 'crashed'

  return (
    <div className="px-9 pt-2 pb-14">
      <div className="relative h-px bg-edge">
        {PLACES.map((name) => {
          const down = crashed && name === 'server'
          return (
            <div key={name} className={`absolute top-0 ${POSITION[name]}`}>
              <span
                className={`absolute size-3 -translate-1/2 rounded-[3px] border transition-colors ${
                  down ? 'border-danger bg-danger' : 'border-muted bg-bg'
                }`}
              />
              <span className="absolute top-3.5 -translate-x-1/2 text-center text-xs whitespace-nowrap">
                <span className={`block font-medium ${down ? 'text-danger' : 'text-ink'}`}>{STACK[name]}</span>
                <span className="text-faint">{down ? t.transaction.down : t.transaction.places[name]}</span>
              </span>
            </div>
          )
        })}
        {place && (
          <span
            className={`absolute size-3 -translate-1/2 rounded-full bg-accent transition-[left] duration-500 ${POSITION[place]}`}
          />
        )}
      </div>
    </div>
  )
}

function DatabaseRow({ write, state }: { write: Write; state: WriteState }) {
  const { t } = useLanguage()
  const values: Record<Write, [before: string, after: string]> = {
    balance: [formatBRL(100_000), formatBRL(62_000)],
    holding: ['0', '10'],
    trade: ['0', '1'],
  }
  const [before, after] = values[write]
  const changed = state === 'pending' || state === 'saved'

  return (
    <div className="flex h-10 items-center gap-3 border-t border-edge text-sm first:border-t-0">
      <dt className="flex-1 text-muted">{t.transaction.rows[write]}</dt>
      <dd className="flex items-center gap-2.5">
        <span className={`rounded-full px-2 text-[11px] leading-5 ${TAG_STYLE[state]}`}>
          {state === 'untouched' ? '' : t.transaction.states[state]}
        </span>
        <span className="min-w-20 text-right font-medium text-ink tabular-nums">{changed ? after : before}</span>
      </dd>
    </div>
  )
}

/** Lets the visitor crash a server mid-purchase, with and without a database transaction. */
export function TransactionDemo() {
  const { t } = useLanguage()
  const [purchase, dispatch] = useReducer(purchaseReducer, initialPurchase)
  const { mode, status, step } = purchase
  const states = writeStates(purchase)
  const outcome = outcomeOf(purchase)

  useEffect(() => {
    if (status !== 'running') return
    const timer = setTimeout(() => dispatch({ type: 'advance' }), STEP_MS)
    return () => clearTimeout(timer)
  }, [status, step])

  return (
    <Section id="transacao" title={t.transaction.title} aside={t.transaction.aside} className="px-3 py-5">
      <Build>
        <div data-crew-quiet="">
          <p className="max-w-[62ch] pb-5 text-[15px] leading-relaxed">{t.transaction.description}</p>

          <div role="group" aria-label={t.transaction.modeLabel} className="mb-6 flex w-fit gap-1 rounded-full border border-edge p-1">
            {MODES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={mode === option}
                onClick={() => dispatch({ type: 'reset', mode: option })}
                className={`h-7 rounded-full px-3 text-xs font-medium transition-colors ${
                  mode === option ? 'bg-surface-hover text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {t.transaction.modes[option]}
              </button>
            ))}
          </div>

          <Track purchase={purchase} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-edge bg-surface p-3.5">
              <h3 className="pb-2 text-xs text-faint">{t.transaction.log}</h3>
              <ol className="min-h-40 font-mono text-[11px] leading-5">
                {logLines(purchase).map(({ text, tone }) => (
                  <li key={text} className={`wrap-break-word ${TONE_STYLE[tone]}`}>
                    {text}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl border border-edge bg-surface p-3.5">
              <h3 className="pb-1 text-xs text-faint">{t.transaction.database}</h3>
              <dl>
                <DatabaseRow write="balance" state={states.balance} />
                <DatabaseRow write="holding" state={states.holding} />
                <DatabaseRow write="trade" state={states.trade} />
              </dl>
            </div>
          </div>

          <p role="status" className="flex min-h-18 items-center text-[15px] text-ink">
            {outcome ? t.transaction.outcomes[outcome] : status === 'running' ? t.transaction.hurry : ''}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {status === 'idle' && <Button onClick={() => dispatch({ type: 'buy' })}>{t.transaction.buy}</Button>}
            {status === 'running' && (
              <Button
                onClick={() => dispatch({ type: 'crash' })}
                disabled={!canCrash(purchase)}
                className="bg-danger! text-bg! hover:opacity-85"
              >
                {t.transaction.crash}
              </Button>
            )}
            {outcome && (
              <Button variant="secondary" onClick={() => dispatch({ type: 'reset' })}>
                {t.transaction.again}
              </Button>
            )}
            <a
              href={SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
            >
              {t.transaction.source}
              <ArrowUpRightIcon size={14} />
            </a>
          </div>
        </div>
      </Build>
    </Section>
  )
}
