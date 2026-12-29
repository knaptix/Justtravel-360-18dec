import type { PaymentGateway, PaymentProvider } from '@/lib/payments/types'

export const DEFAULT_PAYMENT_PROVIDER: PaymentProvider = 'razorpay'

/**
 * Online gateways are registered here once a provider is connected. Razorpay is the
 * intended first provider; until its adapter is added below, checkout creates the
 * reservation with the advance pending so the team can collect it manually.
 */
const gateways: Partial<Record<PaymentProvider, PaymentGateway>> = {}

export function getPaymentGateway(provider: PaymentProvider = DEFAULT_PAYMENT_PROVIDER): PaymentGateway | null {
  return gateways[provider] ?? null
}

export function isPaymentGatewayReady(provider: PaymentProvider = DEFAULT_PAYMENT_PROVIDER) {
  return Boolean(gateways[provider])
}

export function registerPaymentGateway(gateway: PaymentGateway) {
  gateways[gateway.provider] = gateway
}

export type { PaymentGateway, PaymentProvider } from '@/lib/payments/types'
