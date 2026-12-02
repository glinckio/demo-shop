import type { Address, CartItem, ShippingMode } from '../types.js'

export const CUTOFF_HOUR_BRT = 14

export interface CarrierQuote {
  mode: ShippingMode
  businessDays: number
}

export class ExpressUnavailableError extends Error {}

/** Hour of day in Brasília time (UTC-3, no DST). */
const hourInBrasilia = (d: Date): number => (d.getUTCHours() + 24 - 3) % 24

/**
 * Delivery estimate in business days = picking days + carrier days (+ made-to-order lead time).
 * Picking: 1 business day if paid by 14:00 BRT on a business day, otherwise 2.
 */
export function estimateDeliveryDays(
  items: CartItem[],
  address: Address,
  quote: CarrierQuote,
  paidAt: Date,
  isBusinessDay: (d: Date) => boolean,
): number {
  if (quote.mode === 'expressa' && !(address.isCapitalOrMetro && ['sul', 'sudeste'].includes(address.region))) {
    throw new ExpressUnavailableError('Expressa só em capitais e regiões metropolitanas do Sul e Sudeste')
  }
  const beforeCutoff = isBusinessDay(paidAt) && hourInBrasilia(paidAt) < CUTOFF_HOUR_BRT
  const picking = beforeCutoff ? 1 : 2
  const madeToOrder = Math.max(0, ...items.map((i) => i.product.madeToOrderDays ?? 0))
  return picking + madeToOrder + quote.businessDays
}
