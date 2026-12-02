import { type Cents, reais } from '../money.js'
import type { PaymentMethod } from '../types.js'

export const MANUAL_REVIEW_THRESHOLD: Cents = reais(3000)
export const MAX_DECLINED_ATTEMPTS = 3
export const MANUAL_REVIEW_SLA_HOURS = 24

export interface FraudSignals {
  method: PaymentMethod
  total: Cents
  shippingState: string
  billingState: string
  declinedAttempts: number
}

/** Pix and boleto skip antifraud; card goes to manual review on any risk signal. */
export function needsManualReview(s: FraudSignals): boolean {
  if (s.method !== 'credit_card') return false
  return (
    s.total > MANUAL_REVIEW_THRESHOLD ||
    s.shippingState !== s.billingState ||
    s.declinedAttempts > MAX_DECLINED_ATTEMPTS
  )
}

/** No decision within the SLA → payment declined and order cancelled. */
export function reviewExpired(startedAt: Date, now = new Date()): boolean {
  return now.getTime() - startedAt.getTime() > MANUAL_REVIEW_SLA_HOURS * 3_600_000
}
