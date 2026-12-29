import { NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyBookingPayment } from '@/lib/payments/service'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'

const NO_STORE = { 'Cache-Control': 'no-store' }

const verifySchema = z.object({
  reference: z.string().trim().min(3).max(24),
  email: z.string().trim().max(254),
  providerOrderId: z.string().trim().min(3).max(120),
  providerPaymentId: z.string().trim().min(3).max(120),
  signature: z.string().trim().min(8).max(512),
})

/**
 * Razorpay-ready checkout verification. A payment is only applied after the gateway
 * adapter verifies the signature; unsigned browser claims are always rejected.
 */
export async function POST(request: Request) {
  const limit = checkRateLimit(`payment-verify:${clientIpFromHeaders(request.headers)}`, 20, 10 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429, headers: { ...NO_STORE, 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  if (Number(request.headers.get('content-length') ?? 0) > 4096) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 422, headers: NO_STORE })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_input' }, { status: 422, headers: NO_STORE })
  }

  const parsed = verifySchema.safeParse(payload)
  if (!parsed.success) return NextResponse.json({ error: 'invalid_input' }, { status: 422, headers: NO_STORE })

  const result = await verifyBookingPayment(parsed.data)
  if (!result.ok) {
    return NextResponse.json({ error: result.code }, { status: result.status, headers: NO_STORE })
  }

  return NextResponse.json({ payment: result.data }, { status: 200, headers: NO_STORE })
}
