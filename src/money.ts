/** Money is always integer cents to avoid floating point errors. */
export type Cents = number

export const reais = (value: number): Cents => Math.round(value * 100)

export const percentOf = (amount: Cents, percent: number): Cents =>
  Math.round((amount * percent) / 100)

export const formatBRL = (amount: Cents): string =>
  (amount / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
