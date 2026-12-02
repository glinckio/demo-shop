import type { Cents } from '../money.js'
import type { PaymentMethod } from '../types.js'

export const REGRET_PERIOD_DAYS = 7

/** Business days to complete the refund after it is approved. */
export const REFUND_DEADLINE_BUSINESS_DAYS: Record<PaymentMethod, number> = {
  pix: 1,
  credit_card: 2, // requested to the card issuer; shows in 1–2 statements
  boleto: 5, // after the customer provides bank details
}

/** Right of regret (CDC art. 49): 7 calendar days from delivery. */
export function withinRegretPeriod(deliveredAt: Date, now = new Date()): boolean {
  const days = (now.getTime() - deliveredAt.getTime()) / 86_400_000
  return days <= REGRET_PERIOD_DAYS
}

export interface OrderLine {
  sku: string
  /** Paid price for the line (unit price × quantity), before coupon. */
  amount: Cents
}

/**
 * Partial return: refund the returned lines with the coupon discount prorated by line value.
 * Shipping is refunded only when every line comes back.
 */
export function partialRefundAmount(
  lines: OrderLine[],
  returnedSkus: string[],
  couponDiscount: Cents,
  shippingPaid: Cents,
): Cents {
  const orderTotal = lines.reduce((s, l) => s + l.amount, 0)
  const returned = lines.filter((l) => returnedSkus.includes(l.sku))
  const returnedValue = returned.reduce((s, l) => s + l.amount, 0)
  const proratedCoupon = Math.round((couponDiscount * returnedValue) / orderTotal)
  const allReturned = returned.length === lines.length
  return returnedValue - proratedCoupon + (allReturned ? shippingPaid : 0)
}
