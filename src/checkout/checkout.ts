import { type Coupon, percentCouponDiscount, shippingCouponDiscount } from '../coupons/coupons.js'
import type { Cents } from '../money.js'
import { maxInstallments, pixDiscount } from '../payments/methods.js'
import { qualifiesForFreeShipping } from '../shipping/freeShipping.js'
import type { Address, CartItem, Customer, PaymentMethod, ShippingMode } from '../types.js'

export interface CheckoutInput {
  items: CartItem[]
  customer: Customer
  address: Address
  shippingMode: ShippingMode
  /** Carrier prices for this CEP. */
  shippingPrices: Record<ShippingMode, Cents>
  payment: PaymentMethod
  coupon?: Coupon
  now?: Date
}

export interface CheckoutSummary {
  products: Cents
  couponDiscount: Cents
  shipping: Cents
  pixDiscount: Cents
  total: Cents
  freeShipping: boolean
  installmentsAvailable: number
}

/**
 * Order of operations (PAG-001, CUP-001, FRE-001):
 *   1. product coupon on eligible items
 *   2. free shipping check on products after coupon (before Pix)
 *   3. shipping coupon, if any
 *   4. Pix discount on products after coupon (never on shipping)
 */
export function summarize(input: CheckoutInput): CheckoutSummary {
  const now = input.now ?? new Date()
  const products = input.items.reduce((s, i) => s + i.product.price * i.quantity, 0)

  let couponDiscount = 0
  if (input.coupon?.kind === 'percent') {
    couponDiscount = percentCouponDiscount(input.coupon, input.items, input.customer, now)
  }
  const productsAfterCoupon = products - couponDiscount

  const freeShipping = qualifiesForFreeShipping(input.items, productsAfterCoupon, input.address.region)
  const economic = input.shippingPrices.economica
  let shipping = input.shippingPrices[input.shippingMode]
  if (freeShipping) shipping -= economic // express pays only the difference

  if (input.coupon?.kind === 'shipping') {
    shipping -= shippingCouponDiscount(input.coupon, productsAfterCoupon, economic, freeShipping, now)
  }

  const pix = input.payment === 'pix' ? pixDiscount(productsAfterCoupon) : 0
  const total = productsAfterCoupon - pix + shipping

  return {
    products,
    couponDiscount,
    shipping,
    pixDiscount: pix,
    total,
    freeShipping,
    installmentsAvailable: input.payment === 'credit_card' ? maxInstallments(total) : 1,
  }
}
