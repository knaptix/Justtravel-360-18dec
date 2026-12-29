export type PaymentProvider = 'razorpay'
export type PaymentPurpose = 'advance' | 'balance'
export type PaymentCurrency = 'INR'

export type PaymentCustomer = {
  name: string
  email: string
  phone: string
}

export type GatewayOrderRequest = {
  bookingReference: string
  /** Amount in the smallest currency unit (paise for INR). */
  amountMinor: number
  currency: PaymentCurrency
  purpose: PaymentPurpose
  customer: PaymentCustomer
  description: string
  notes: Record<string, string>
}

export type GatewayOrder = {
  provider: PaymentProvider
  providerOrderId: string
  amountMinor: number
  currency: PaymentCurrency
  /** Public checkout configuration handed to the browser SDK. Never contains secrets. */
  checkout: {
    keyId: string
    name: string
    description: string
  }
}

export type GatewayVerificationInput = {
  providerOrderId: string
  providerPaymentId: string
  signature: string
}

export type GatewayVerificationResult = {
  verified: boolean
  providerPaymentId: string | null
  providerOrderId: string | null
  amountMinor: number | null
  method: string | null
}

export type GatewayWebhookInput = {
  rawBody: string
  headers: Record<string, string>
}

export type GatewayWebhookEvent = {
  type: 'payment.captured' | 'payment.failed' | 'other'
  providerOrderId: string | null
  providerPaymentId: string | null
  amountMinor: number | null
  method: string | null
  failureReason: string | null
}

/**
 * Contract every payment provider implements (Razorpay first). The rest of the app only
 * talks to this interface, so wiring a provider never touches booking or UI code.
 */
export interface PaymentGateway {
  provider: PaymentProvider
  createOrder(request: GatewayOrderRequest): Promise<GatewayOrder>
  verifyPayment(input: GatewayVerificationInput): Promise<GatewayVerificationResult>
  parseWebhook(input: GatewayWebhookInput): Promise<GatewayWebhookEvent | null>
}
