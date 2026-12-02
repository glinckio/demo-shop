import { describe, expect, it } from 'vitest'
import { summarize } from '../src/checkout/checkout.js'
import { BEMVINDO10 } from '../src/coupons/coupons.js'
import { reais } from '../src/money.js'
import type { Address, CartItem } from '../src/types.js'

const sp: Address = { cep: '01000-000', state: 'SP', region: 'sudeste', isCapitalOrMetro: true }
const tenis: CartItem = { product: { sku: 'TEN-1', name: 'Tênis', price: reais(200) }, quantity: 1 }

describe('summarize', () => {
  it('coupon → free shipping → pix', () => {
    const s = summarize({
      items: [tenis],
      customer: { cpf: '1', hasPaidOrderBefore: false },
      address: sp,
      shippingMode: 'economica',
      shippingPrices: { economica: reais(20), expressa: reais(35) },
      payment: 'pix',
      coupon: BEMVINDO10,
    })
    expect(s.couponDiscount).toBe(reais(20))
    // 180 after coupon < 199 → no free shipping
    expect(s.freeShipping).toBe(false)
    expect(s.pixDiscount).toBe(reais(9))
    expect(s.total).toBe(reais(180 - 9 + 20))
  })
})
