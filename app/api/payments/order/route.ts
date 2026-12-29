import { NextResponse } from 'next/server'
import { z } from 'zod'
import { startBookingPayment } from '@/lib/payments/service'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'

const NO_STORE = { 'Cache-Control': 'no-store' }

const orderSchema = z.object({
  reference: z.string().trim().min(3).max(24),
  email: z.string().trim().max(254),
  purpose: z.enum(['advance', 'balance']).default('advance'),
})

/**
 * Razorpay-ready integration point. Called by the checkout before opening the payment
 * SDK; returns 503 payment_gateway_not_configured until a provider is registered.
 */
export async function POST(request: Request) {
  const limit = checkRateLimit(`payment-order:${clientIpFromHeaders(request.headers)}`, 20, 10 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429, headers: { ...NO_STORE, 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  if (Number(request.headers.get('content-length') ?? 0) > 2048) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 422, headers: NO_STORE })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_input' }, { status: 422, headers: NO_STORE })
  }

  const parsed = orderSchema.safeParse(payload)
  if (!parsed.success) return NextResponse.json({ error: 'invalid_input' }, { status: 422, headers: NO_STORE })

  const result = await startBookingPayment(parsed.data)
  if (!result.ok) {
    return NextResponse.json({ error: result.code }, { status: result.status, headers: NO_STORE })
  }

  return NextResponse.json({ payment: result.data }, { status: 200, headers: NO_STORE })
}
