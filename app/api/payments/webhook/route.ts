import { NextResponse } from 'next/server'
import { handlePaymentWebhook } from '@/lib/payments/service'

const NO_STORE = { 'Cache-Control': 'no-store' }

/**
 * Razorpay-ready webhook endpoint. Signature verification and event parsing live in the
 * gateway adapter; processing is idempotent so provider retries are safe.
 */
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > 65536) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 413, headers: NO_STORE })
  }

  const rawBody = await request.text()
  const headers: Record<string, string> = {}
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value
  })

  const result = await handlePaymentWebhook({ rawBody, headers })
  if (!result.ok) {
    return NextResponse.json({ error: result.code }, { status: result.status, headers: NO_STORE })
  }

  return NextResponse.json({ received: true, ...result.data }, { status: 200, headers: NO_STORE })
}
