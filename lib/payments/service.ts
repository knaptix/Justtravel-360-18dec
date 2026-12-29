import { applyCapturedPayment, findBookingForPayment, markPaymentFailed, recordPaymentOrder, type PaymentBooking } from '@/lib/bookings'
import { normalizeBookingReference } from '@/lib/booking-format'
import { getPaymentGateway } from '@/lib/payments'
import type { GatewayOrder, PaymentPurpose } from '@/lib/payments/types'

export type PaymentErrorCode =
  | 'invalid_input'
  | 'not_found'
  | 'nothing_due'
  | 'gateway_not_configured'
  | 'verification_failed'
  | 'server_error'

export type PaymentResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: PaymentErrorCode; status: number; details?: Record<string, unknown> }

/** Outstanding amount for the requested purpose, derived only from server-side booking data. */
export function amountDueForBooking(booking: Pick<PaymentBooking, 'advanceAmount' | 'paidAmount' | 'totalAmount'>, purpose: PaymentPurpose) {
  const target =
    purpose === 'advance'
      ? booking.totalAmount !== null
        ? Math.min(booking.advanceAmount, booking.totalAmount)
        : booking.advanceAmount
      : booking.totalAmount ?? 0
  return Math.max(Math.round((target - booking.paidAmount) * 100) / 100, 0)
}

/**
 * Creates a provider order for the booking's advance or balance. Once a gateway is
 * registered in lib/payments, this is the single place that starts online checkout.
 */
export async function startBookingPayment(input: {
  reference: string
  email: string
  purpose: PaymentPurpose
}): Promise<PaymentResult<{ order: GatewayOrder; bookingReference: string; purpose: PaymentPurpose; amount: number }>> {
  const reference = normalizeBookingReference(input.reference)
  const email = input.email.trim().toLowerCase()
  if (!reference || !email) return { ok: false, code: 'invalid_input', status: 422 }

  try {
    const booking = await findBookingForPayment(reference, email)
    if (!booking) return { ok: false, code: 'not_found', status: 404 }

    const amount = amountDueForBooking(booking, input.purpose)
    if (amount <= 0) return { ok: false, code: 'nothing_due', status: 409 }

    const gateway = getPaymentGateway()
    if (!gateway) return { ok: false, code: 'gateway_not_configured', status: 503 }

    const order = await gateway.createOrder({
      bookingReference: booking.reference,
      amountMinor: Math.round(amount * 100),
      currency: 'INR',
      purpose: input.purpose,
      customer: {
        name: booking.travellerName,
        email: booking.email,
        phone: booking.phone ?? '',
      },
      description: input.purpose === 'advance' ? `Booking amount · ${booking.tripTitle}` : `Balance payment · ${booking.tripTitle}`,
      notes: {
        booking_reference: booking.reference,
        purpose: input.purpose,
      },
    })

    await recordPaymentOrder({
      bookingId: booking.id,
      provider: order.provider,
      purpose: input.purpose,
      amount,
      currency: order.currency,
      providerOrderId: order.providerOrderId,
    })

    return { ok: true, data: { order, bookingReference: booking.reference, purpose: input.purpose, amount } }
  } catch (error) {
    console.error('[v0] payment order failed:', error instanceof Error ? error.message : error)
    return { ok: false, code: 'server_error', status: 500 }
  }
}

/** Verifies a checkout callback signature before applying the captured payment. */
export async function verifyBookingPayment(input: {
  reference: string
  email: string
  providerOrderId: string
  providerPaymentId: string
  signature: string
}): Promise<PaymentResult<{ reference: string; applied: boolean; paymentStatus: string | null }>> {
  const reference = normalizeBookingReference(input.reference)
  const email = input.email.trim().toLowerCase()
  if (!reference || !email || !input.providerOrderId || !input.providerPaymentId || !input.signature) {
    return { ok: false, code: 'invalid_input', status: 422 }
  }

  try {
    const booking = await findBookingForPayment(reference, email)
    if (!booking) return { ok: false, code: 'not_found', status: 404 }

    const gateway = getPaymentGateway()
    if (!gateway) return { ok: false, code: 'gateway_not_configured', status: 503 }

    const verification = await gateway.verifyPayment({
      providerOrderId: input.providerOrderId,
      providerPaymentId: input.providerPaymentId,
      signature: input.signature,
    })
    if (!verification.verified || !verification.providerPaymentId) {
      return { ok: false, code: 'verification_failed', status: 400 }
    }

    const result = await applyCapturedPayment({
      providerOrderId: verification.providerOrderId ?? input.providerOrderId,
      providerPaymentId: verification.providerPaymentId,
      amount: (verification.amountMinor ?? 0) / 100,
      method: verification.method,
    })

    return {
      ok: true,
      data: { reference: booking.reference, applied: result.applied, paymentStatus: result.paymentStatus },
    }
  } catch (error) {
    console.error('[v0] payment verification failed:', error instanceof Error ? error.message : error)
    return { ok: false, code: 'server_error', status: 500 }
  }
}

/** Provider webhook entry point; retries are safe because applying a payment is idempotent. */
export async function handlePaymentWebhook(input: {
  rawBody: string
  headers: Record<string, string>
}): Promise<PaymentResult<{ applied: boolean; event: string }>> {
  const gateway = getPaymentGateway()
  if (!gateway) return { ok: false, code: 'gateway_not_configured', status: 503 }

  try {
    const event = await gateway.parseWebhook(input)
    if (!event) return { ok: false, code: 'verification_failed', status: 400 }

    if (event.type === 'payment.captured' && event.providerOrderId && event.providerPaymentId) {
      const result = await applyCapturedPayment({
        providerOrderId: event.providerOrderId,
        providerPaymentId: event.providerPaymentId,
        amount: (event.amountMinor ?? 0) / 100,
        method: event.method,
      })
      return { ok: true, data: { applied: result.applied, event: event.type } }
    }

    if (event.type === 'payment.failed' && event.providerOrderId) {
      await markPaymentFailed(event.providerOrderId, event.failureReason)
      return { ok: true, data: { applied: false, event: event.type } }
    }

    return { ok: true, data: { applied: false, event: 'ignored' } }
  } catch (error) {
    console.error('[v0] payment webhook failed:', error instanceof Error ? error.message : error)
    return { ok: false, code: 'server_error', status: 500 }
  }
}
