export const MAX_DELIVERY_ATTEMPTS = 3
export const LOST_PACKAGE_AFTER_BUSINESS_DAYS = 5

export type FailureCause = 'ausente' | 'endereco_incorreto' | 'extravio'
export type CustomerChoice = 'reenvio' | 'estorno'

export interface FailedDeliveryOutcome {
  chargeNewShipping: boolean
  refundProducts: boolean
  refundOriginalShipping: boolean
}

export function resolveFailedDelivery(
  cause: FailureCause,
  choice: CustomerChoice,
): FailedDeliveryOutcome {
  if (cause === 'extravio') {
    // Carrier lost it: resend for free or full refund with shipping.
    return choice === 'reenvio'
      ? { chargeNewShipping: false, refundProducts: false, refundOriginalShipping: false }
      : { chargeNewShipping: false, refundProducts: true, refundOriginalShipping: true }
  }
  // Absent customer or wrong address: new shipping is charged (no free shipping),
  // or refund of products only.
  return choice === 'reenvio'
    ? { chargeNewShipping: true, refundProducts: false, refundOriginalShipping: false }
    : { chargeNewShipping: false, refundProducts: true, refundOriginalShipping: false }
}

export const shouldReturnToWarehouse = (attempts: number): boolean =>
  attempts >= MAX_DELIVERY_ATTEMPTS
