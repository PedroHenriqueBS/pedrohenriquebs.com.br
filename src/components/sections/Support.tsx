import { useState, type FormEvent, type ReactNode } from 'react'
import { useLanguage } from '../../i18n'
import { useCheckout } from '../../hooks/useCheckout'
import { SUPPORT_LIMITS } from '../../lib/checkout'
import { formatBRL, parseAmountToCents } from '../../lib/format'
import { Build } from '../crew/Build'
import { Section } from '../layout/Section'
import { Button } from '../ui/Button'
import { Spinner } from '../ui/Spinner'

const SECTION_ID = 'apoie'
const PRESET_AMOUNTS_CENTS = [500, 1000, 2500, 5000] as const

function SupportForm({
  onSubmit,
  submitting,
}: {
  onSubmit: (amountCents: number, message: string) => void
  submitting: boolean
}) {
  const { t } = useLanguage()
  const [selectedPreset, setSelectedPreset] = useState<number | null>(PRESET_AMOUNTS_CENTS[1])
  const [customAmount, setCustomAmount] = useState('')
  const [message, setMessage] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  const resolveAmount = (): number | null => {
    if (customAmount.trim()) return parseAmountToCents(customAmount)
    return selectedPreset
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const amount = resolveAmount()
    if (amount === null || amount < SUPPORT_LIMITS.minCents || amount > SUPPORT_LIMITS.maxCents) {
      setValidationError(
        t.support.invalidAmount(formatBRL(SUPPORT_LIMITS.minCents), formatBRL(SUPPORT_LIMITS.maxCents)),
      )
      return
    }
    setValidationError(null)
    onSubmit(amount, message.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <fieldset>
        <legend className="pb-2 text-sm text-muted">{t.support.amountLabel}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRESET_AMOUNTS_CENTS.map((preset) => {
            const selected = selectedPreset === preset && !customAmount.trim()
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setSelectedPreset(preset)
                  setCustomAmount('')
                }}
                aria-pressed={selected}
                className={`h-10 rounded-lg border text-sm font-medium tabular-nums transition-colors ${
                  selected
                    ? 'border-accent bg-accent/10 text-ink'
                    : 'border-edge text-body hover:bg-surface'
                }`}
              >
                {formatBRL(preset)}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm text-muted">
            {t.support.customAmountLabel}
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={customAmount}
            onChange={(event) => setCustomAmount(event.target.value)}
            placeholder={t.support.customAmountPlaceholder}
            className="h-10 rounded-lg border border-edge bg-bg px-3 text-base text-ink placeholder:text-faint sm:text-sm"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm text-muted">{t.support.messageLabel}</span>
          <input
            type="text"
            value={message}
            maxLength={SUPPORT_LIMITS.maxMessageLength}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t.support.messagePlaceholder}
            className="h-10 rounded-lg border border-edge bg-bg px-3 text-base text-ink placeholder:text-faint sm:text-sm"
          />
        </label>
      </div>

      {validationError && (
        <p role="alert" className="text-sm text-danger">
          {validationError}
        </p>
      )}

      <Button type="submit" disabled={submitting} className="self-start">
        {submitting && <Spinner />}
        {submitting ? t.support.redirecting : t.support.submit}
      </Button>
      <p className="text-[13px] text-muted">{t.support.secureNote}</p>
    </form>
  )
}

function Notice({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-6 text-center">
      {title && <h3 className="text-xl font-medium text-ink">{title}</h3>}
      {children}
    </div>
  )
}

export function Support() {
  const { t } = useLanguage()
  const { state, pay, reset } = useCheckout(SECTION_ID)

  return (
    <Section id={SECTION_ID} title={t.support.title} className="px-3 py-5">
      <Build>
        {(state.step === 'idle' || state.step === 'redirecting') && (
          <>
            <p className="max-w-[62ch] pb-5 text-[15px] leading-relaxed">{t.support.description}</p>
            <SupportForm
              onSubmit={(amount, message) => void pay(amount, message)}
              submitting={state.step === 'redirecting'}
            />
          </>
        )}

        {state.step === 'confirming' && (
          <Notice>
            <p className="flex items-center gap-2 text-sm text-muted">
              <Spinner />
              {t.support.confirming}
            </p>
          </Notice>
        )}

        {state.step === 'paid' && (
          <Notice title={t.support.paidTitle}>
            <p className="max-w-[420px] text-[15px] text-muted">
              {t.support.paidDescription(formatBRL(state.amount))}
            </p>
          </Notice>
        )}

        {state.step === 'unconfirmed' && (
          <Notice title={t.support.unconfirmedTitle}>
            <p className="max-w-[420px] text-[15px] text-muted">{t.support.unconfirmedDescription}</p>
          </Notice>
        )}

        {state.step === 'error' && (
          <Notice>
            <p className="max-w-[420px] text-[15px] text-muted">
              {state.unavailable ? t.support.unavailable : t.support.errorGeneric}
            </p>
            <Button variant="secondary" onClick={reset}>
              {t.support.startOver}
            </Button>
          </Notice>
        )}
      </Build>
    </Section>
  )
}
