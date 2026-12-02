export type OrderStatus =
  | 'aguardando_pagamento'
  | 'pago'
  | 'em_separacao'
  | 'enviado'
  | 'entregue'
  | 'cancelado'
  | 'devolvido'

/** Allowed transitions. `cancelado` and `devolvido` are terminal. */
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  aguardando_pagamento: ['pago', 'cancelado'],
  pago: ['em_separacao', 'cancelado'],
  em_separacao: ['enviado', 'cancelado'],
  enviado: ['entregue'],
  entregue: ['devolvido'],
  cancelado: [],
  devolvido: [],
}

export class InvalidTransitionError extends Error {
  constructor(from: OrderStatus, to: OrderStatus) {
    super(`Cannot move order from ${from} to ${to}`)
  }
}

export function transition(from: OrderStatus, to: OrderStatus): OrderStatus {
  if (!TRANSITIONS[from].includes(to)) throw new InvalidTransitionError(from, to)
  return to
}

/** Every status change e-mails the customer, except `em_separacao`. */
export const shouldNotifyCustomer = (status: OrderStatus): boolean => status !== 'em_separacao'
