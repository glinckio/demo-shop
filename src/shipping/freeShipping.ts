import { type Cents, reais } from '../money.js'
import type { CartItem, Region } from '../types.js'

export const FREE_SHIPPING_MIN: Record<Region, Cents> = {
  sul: reais(199),
  sudeste: reais(199),
  'centro-oeste': reais(299),
  nordeste: reais(299),
  norte: reais(299),
}

/**
 * Free economic shipping by order value.
 * `productsAfterCoupon` must already include the coupon discount but NOT the Pix discount.
 */
export function qualifiesForFreeShipping(
  items: CartItem[],
  productsAfterCoupon: Cents,
  region: Region,
): boolean {
  if (items.some((i) => i.product.bulky)) return false
  return productsAfterCoupon >= FREE_SHIPPING_MIN[region]
}
