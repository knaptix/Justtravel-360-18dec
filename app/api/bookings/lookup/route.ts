import { NextResponse } from 'next/server'
import { findBookingForTraveller } from '@/lib/bookings'
import { BOOKING_EMAIL_PATTERN, normalizeBookingReference } from '@/lib/booking-format'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'

const NO_STORE = { 'Cache-Control': 'no-store' }
const MAX_LOOKUPS_PER_WINDOW = 15
const WINDOW_MS = 5 * 60 * 1000

export async function POST(request: Request) {
  const limit = checkRateLimit(`booking-lookup:${clientIpFromHeaders(request.headers)}`, MAX_LOOKUPS_PER_WINDOW, WINDOW_MS)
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

  const { reference, email } = (payload ?? {}) as { reference?: unknown; email?: unknown }
  const normalizedReference = typeof reference === 'string' ? normalizeBookingReference(reference) : ''
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (!normalizedReference || !BOOKING_EMAIL_PATTERN.test(normalizedEmail) || normalizedEmail.length > 254) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 422, headers: NO_STORE })
  }

  try {
    const booking = await findBookingForTraveller(normalizedReference, normalizedEmail)
    // Same response whether the reference or the email did not match, so neither can be probed.
    if (!booking) return NextResponse.json({ error: 'not_found' }, { status: 404, headers: NO_STORE })
    return NextResponse.json({ booking }, { status: 200, headers: NO_STORE })
  } catch (error) {
    console.error('[v0] booking lookup failed:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'server_error' }, { status: 500, headers: NO_STORE })
  }
}
