import type { Language } from '../i18n'

/** Keep in sync with the limits in api/checkout.ts. */
export const SUPPORT_LIMITS = {
  /** R$ 5,00 */
  minCents: 500,
  /** R$ 500,00 */
  maxCents: 50_000,
  maxMessageLength: 140,
} as const

export class CheckoutError extends Error {
  /** Payments are switched off on the server, so trying again won't help. */
  readonly unavailable: boolean

  constructor(status: number) {
    super(`HTTP ${status}`)
    this.name = 'CheckoutError'
    this.unavailable = status === 503
  }
}

export interface CheckoutResult {
  paid: boolean
  amount: number
}

/** Creates a Stripe Checkout session and returns the address of its payment page. */
export async function createCheckout(order: { amount: number; message: string; lang: Language }): Promise<string> {
  const response = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  })
  if (!response.ok) throw new CheckoutError(response.status)
  const { url } = (await response.json()) as { url: string }
  return url
}

export async function fetchCheckout(id: string): Promise<CheckoutResult> {
  const response = await fetch(`/api/checkout?id=${encodeURIComponent(id)}`)
  if (!response.ok) throw new CheckoutError(response.status)
  return (await response.json()) as CheckoutResult
}

const RETURN_PARAM = 'checkout'

/** What Stripe put in the address when it sent the visitor back: a session id or "canceled". */
export function readCheckoutReturn(): string | null {
  return new URLSearchParams(window.location.search).get(RETURN_PARAM)
}
