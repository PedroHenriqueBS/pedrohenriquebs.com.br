import { useCallback, useEffect, useState } from 'react'
import { useLanguage } from '../i18n'
import { CheckoutError, createCheckout, fetchCheckout, readCheckoutReturn } from '../lib/checkout'

const POLL_INTERVAL_MS = 3000
const MAX_CHECKS = 10

export type CheckoutState =
  | { step: 'idle' }
  | { step: 'redirecting' }
  | { step: 'confirming'; sessionId: string }
  | { step: 'paid'; amount: number }
  | { step: 'unconfirmed' }
  | { step: 'error'; unavailable: boolean }

function initialState(): CheckoutState {
  const returned = readCheckoutReturn()
  return returned?.startsWith('cs_') ? { step: 'confirming', sessionId: returned } : { step: 'idle' }
}

/**
 * Payment flow: idle → redirecting → (Stripe's page) → confirming → paid.
 * "unconfirmed" covers a payment the bank takes longer to report.
 */
export function useCheckout(sectionId: string) {
  const { lang } = useLanguage()
  const [state, setState] = useState<CheckoutState>(initialState)
  const sessionId = state.step === 'confirming' ? state.sessionId : null

  // Back from Stripe: show the section and drop the session id from the address.
  useEffect(() => {
    if (!readCheckoutReturn()) return
    window.history.replaceState(window.history.state, '', `${window.location.pathname}#${sectionId}`)
    document.getElementById(sectionId)?.scrollIntoView()
  }, [sectionId])

  // The browser's back button can restore this page frozen in "redirecting".
  useEffect(() => {
    const handleShow = (event: PageTransitionEvent) => {
      if (event.persisted) setState({ step: 'idle' })
    }
    window.addEventListener('pageshow', handleShow)
    return () => window.removeEventListener('pageshow', handleShow)
  }, [])

  useEffect(() => {
    if (!sessionId) return
    let stopped = false
    let timer = 0

    const check = async (attempt: number) => {
      const result = await fetchCheckout(sessionId).catch(() => null)
      if (stopped) return
      if (result?.paid) setState({ step: 'paid', amount: result.amount })
      else if (attempt >= MAX_CHECKS) setState({ step: 'unconfirmed' })
      else timer = window.setTimeout(() => void check(attempt + 1), POLL_INTERVAL_MS)
    }

    void check(1)
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }, [sessionId])

  const pay = useCallback(
    async (amount: number, message: string) => {
      setState({ step: 'redirecting' })
      try {
        window.location.assign(await createCheckout({ amount, message, lang }))
      } catch (error) {
        setState({ step: 'error', unavailable: error instanceof CheckoutError && error.unavailable })
      }
    },
    [lang],
  )

  const reset = useCallback(() => setState({ step: 'idle' }), [])

  return { state, pay, reset }
}
