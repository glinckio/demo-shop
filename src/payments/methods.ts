import { type Cents, percentOf, reais } from '../money.js'
import type { PaymentMethod } from '../types.js'

export const PIX_DISCOUNT_PERCENT = 5
export const PIX_EXPIRATION_MINUTES = 30
export const BOLETO_EXPIRATION_BUSINESS_DAYS = 3

export const MAX_INSTALLMENTS = 10
export const MIN_INSTALLMENT: Cents = reais(50)
export const MIN_TOTAL_FOR_INSTALLMENTS: Cents = reais(100)

/** Pix discount applies to products only (after coupon), never to shipping. */
export function pixDiscount(productsAfterCoupon: Cents): Cents {
  return percentOf(productsAfterCoupon, PIX_DISCOUNT_PERCENT)
}

/** Interest-free installments: min R$ 50 per installment, up to 10x, cash only below R$ 100. */
export function maxInstallments(total: Cents): number {
  if (total < MIN_TOTAL_FOR_INSTALLMENTS) return 1
  return Math.min(MAX_INSTALLMENTS, Math.round(total / MIN_INSTALLMENT))
}

export function paymentExpiresAt(method: PaymentMethod, createdAt: Date, addBusinessDays: (d: Date, n: number) => Date): Date | null {
  switch (method) {
    case 'pix':
      return new Date(createdAt.getTime() + PIX_EXPIRATION_MINUTES * 60_000)
    case 'boleto':
      return addBusinessDays(createdAt, BOLETO_EXPIRATION_BUSINESS_DAYS)
    case 'credit_card':
      return null // approved or declined on the spot
  }
}
