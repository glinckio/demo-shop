import type { CartItem } from '../types.js'

export const MAX_UNITS_PER_SKU = 10
export const FLASH_SALE_MAX_PER_CPF = 2
export const FLASH_SALE_WINDOW_MS = 24 * 60 * 60 * 1000

export interface StockRepository {
  available(sku: string): number
  reserve(orderId: string, sku: string, quantity: number): void
  release(orderId: string): void
}

export interface FlashSaleHistory {
  /** Units of `sku` bought by `cpf` since `since`. */
  unitsBought(cpf: string, sku: string, since: Date): number
}

export class CheckoutBlockedError extends Error {
  constructor(
    message: string,
    readonly sku: string,
    readonly maxAllowed: number,
  ) {
    super(message)
  }
}

/**
 * Stock is reserved when the order is created (not when added to cart).
 * All-or-nothing: if any line fails, nothing is reserved and the order is not created.
 */
export function reserveStock(
  orderId: string,
  cpf: string,
  items: CartItem[],
  stock: StockRepository,
  flashHistory: FlashSaleHistory,
  now = new Date(),
): void {
  for (const { product, quantity } of items) {
    if (quantity > MAX_UNITS_PER_SKU) {
      throw new CheckoutBlockedError('Limite por SKU', product.sku, MAX_UNITS_PER_SKU)
    }
    if (product.flashSale) {
      const since = new Date(now.getTime() - FLASH_SALE_WINDOW_MS)
      const already = flashHistory.unitsBought(cpf, product.sku, since)
      const left = Math.max(0, FLASH_SALE_MAX_PER_CPF - already)
      if (quantity > left) {
        throw new CheckoutBlockedError('Limite da oferta relâmpago', product.sku, left)
      }
    }
    const available = stock.available(product.sku)
    if (quantity > available) {
      throw new CheckoutBlockedError('Estoque insuficiente', product.sku, available)
    }
  }
  for (const { product, quantity } of items) stock.reserve(orderId, product.sku, quantity)
}

/** Called when payment expires or the order is cancelled. */
export function releaseStock(orderId: string, stock: StockRepository): void {
  stock.release(orderId)
}
