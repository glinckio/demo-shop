import { type Cents, percentOf, reais } from '../money.js'
import type { CartItem, Customer } from '../types.js'

export type Coupon =
  | {
      code: string
      kind: 'percent'
      percent: number
      maxDiscount?: Cents
      minProducts?: Cents
      firstPurchaseOnly?: boolean
      expiresAt: Date
    }
  | { code: string; kind: 'shipping'; minProducts: Cents; expiresAt: Date }

export const BEMVINDO10: Coupon = {
  code: 'BEMVINDO10',
  kind: 'percent',
  percent: 10,
  maxDiscount: reais(50),
  minProducts: reais(150),
  firstPurchaseOnly: true,
  expiresAt: new Date('2099-12-31T23:59:59-03:00'),
}

export class CouponError extends Error {}

const subtotal = (items: CartItem[]): Cents =>
  items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)

/** Items that accept coupons: anything not on "de/por" sale. */
export const couponEligibleItems = (items: CartItem[]): CartItem[] =>
  items.filter((i) => !i.product.onSale)

/**
 * Discount on products for a percent coupon. One coupon per order, enforced by the caller.
 * Throws CouponError when the coupon does not apply.
 */
export function percentCouponDiscount(
  coupon: Extract<Coupon, { kind: 'percent' }>,
  items: CartItem[],
  customer: Customer,
  now = new Date(),
): Cents {
  if (now > coupon.expiresAt) throw new CouponError('Cupom expirado')
  if (coupon.firstPurchaseOnly && customer.hasPaidOrderBefore) {
    throw new CouponError('Cupom só para primeira compra')
  }
  if (coupon.minProducts !== undefined && subtotal(items) < coupon.minProducts) {
    throw new CouponError('Pedido abaixo do mínimo do cupom')
  }
  const base = subtotal(couponEligibleItems(items))
  const discount = percentOf(base, coupon.percent)
  return coupon.maxDiscount === undefined ? discount : Math.min(discount, coupon.maxDiscount)
}

/** Shipping coupon covers the economic shipping price; customer pays the difference for express. */
export function shippingCouponDiscount(
  coupon: Extract<Coupon, { kind: 'shipping' }>,
  products: Cents,
  economicShipping: Cents,
  alreadyFreeShipping: boolean,
  now = new Date(),
): Cents {
  if (now > coupon.expiresAt) throw new CouponError('Cupom expirado')
  if (alreadyFreeShipping) throw new CouponError('Pedido já tem frete grátis')
  if (products < coupon.minProducts) throw new CouponError('Pedido abaixo do mínimo do cupom')
  return economicShipping
}
