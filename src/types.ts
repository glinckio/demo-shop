import type { Cents } from './money.js'

export type Region = 'sul' | 'sudeste' | 'centro-oeste' | 'nordeste' | 'norte'

export type PaymentMethod = 'pix' | 'boleto' | 'credit_card'

export type ShippingMode = 'economica' | 'expressa'

export interface Product {
  sku: string
  name: string
  price: Cents
  /** Price "de/por": coupons do not apply (CUP-001). */
  onSale?: boolean
  /** Flash sale: max 2 units per CPF every 24h (PED-003). */
  flashSale?: boolean
  /** Bulky items never get free shipping (FRE-001). */
  bulky?: boolean
  /** Made to order: supplier lead time in business days (FRE-002). */
  madeToOrderDays?: number
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Address {
  cep: string
  state: string
  region: Region
  isCapitalOrMetro: boolean
}

export interface Customer {
  cpf: string
  hasPaidOrderBefore: boolean
}
