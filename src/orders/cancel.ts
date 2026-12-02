import type { OrderStatus } from './status.js'

export type CancelActor = 'customer' | 'support' | 'system'

export interface CancelDecision {
  allowed: boolean
  reason?: string
  /** Paid orders get a full automatic refund, shipping included. */
  fullRefund: boolean
  /** Single-use coupon goes back to the customer if still valid. */
  restoreCoupon: boolean
}

export function canCancel(
  status: OrderStatus,
  actor: CancelActor,
  opts: { pickedUpByCarrier?: boolean } = {},
): CancelDecision {
  const paid = status !== 'aguardando_pagamento'

  if (status === 'aguardando_pagamento' || status === 'pago') {
    return { allowed: true, fullRefund: paid, restoreCoupon: true }
  }

  if (status === 'em_separacao') {
    if (actor === 'customer') {
      return {
        allowed: false,
        reason: 'Em separação: só o atendimento pode cancelar',
        fullRefund: false,
        restoreCoupon: false,
      }
    }
    if (opts.pickedUpByCarrier) {
      return {
        allowed: false,
        reason: 'Pacote já coletado',
        fullRefund: false,
        restoreCoupon: false,
      }
    }
    return { allowed: true, fullRefund: true, restoreCoupon: true }
  }

  return {
    allowed: false,
    reason: 'Após o envio, use recusa na entrega ou direito de arrependimento',
    fullRefund: false,
    restoreCoupon: false,
  }
}
