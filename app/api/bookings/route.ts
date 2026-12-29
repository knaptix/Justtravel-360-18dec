import { NextResponse } from 'next/server'
import { z } from 'zod'
import { buildBookableCatalog, resolveBookingSelection } from '@/lib/booking-catalog'
import { createOnlineBooking } from '@/lib/bookings'
import { getTrips, getUpcomingDepartures } from '@/lib/cms'
import {
  BOOKING_EMAIL_PATTERN,
  BOOKING_PHONE_PATTERN,
  MAX_TRAVELLERS,
  PAYMENT_CURRENCY,
  computeBookingTotals,
  formatInr,
  isValidIsoDate,
  normalizePhone,
  subtractIsoDays,
  todayInIndia,
} from '@/lib/booking-format'
import { DEFAULT_PAYMENT_PROVIDER, isPaymentGatewayReady } from '@/lib/payments'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'

const NO_STORE = { 'Cache-Control': 'no-store' }
const MAX_BOOKINGS_PER_WINDOW = 10
const WINDOW_MS = 10 * 60 * 1000

const createBookingSchema = z.object({
  journeyKey: z.string().trim().min(3).max(200),
  packageId: z.string().trim().min(1).max(80),
  travellers: z.number().int().min(1).max(MAX_TRAVELLERS),
  preferredDate: z.string().trim().max(10).optional(),
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().max(254).regex(BOOKING_EMAIL_PATTERN),
    phone: z.string().trim().max(20).regex(BOOKING_PHONE_PATTERN),
    notes: z.string().trim().max(1000).optional(),
  }),
})

function fail(error: string, status: number, details: Record<string, unknown> = {}) {
  return NextResponse.json({ error, ...details }, { status, headers: NO_STORE })
}

export async function POST(request: Request) {
  const limit = checkRateLimit(`booking-create:${clientIpFromHeaders(request.headers)}`, MAX_BOOKINGS_PER_WINDOW, WINDOW_MS)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429, headers: { ...NO_STORE, 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  if (Number(request.headers.get('content-length') ?? 0) > 8192) return fail('invalid_input', 422)

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return fail('invalid_input', 422)
  }

  const parsed = createBookingSchema.safeParse(payload)
  if (!parsed.success) {
    return fail('invalid_input', 422, { fields: parsed.error.issues.map((issue) => issue.path.join('.')) })
  }
  const input = parsed.data
  const email = input.customer.email.trim().toLowerCase()
  const phone = normalizePhone(input.customer.phone)
  const today = todayInIndia()

  try {
    const [trips, departures] = await Promise.all([getTrips(), getUpcomingDepartures()])
    const catalog = buildBookableCatalog(trips, departures)
    const selection = resolveBookingSelection(catalog, { journeyKey: input.journeyKey, packageId: input.packageId })
    if (!selection) return fail('journey_unavailable', 422)

    const { journey, pkg } = selection

    if (journey.seatsAvailable !== null && input.travellers > journey.seatsAvailable) {
      return fail('seats_unavailable', 409, { seatsAvailable: journey.seatsAvailable })
    }

    let travelDate: string | null = journey.departureDate
    if (journey.kind === 'trip' && input.preferredDate) {
      if (!isValidIsoDate(input.preferredDate) || input.preferredDate < today) return fail('invalid_date', 422)
      travelDate = input.preferredDate
    }

    const totals = computeBookingTotals(pkg.price, input.travellers)
    const balanceWindow = journey.departureDate ? subtractIsoDays(journey.departureDate, 21) : ''
    const balanceDueDate = balanceWindow && balanceWindow >= today ? balanceWindow : null
    const customerNote = input.customer.notes?.trim()
    const notes = [customerNote, `Reserved online. Booking amount of ${formatInr(totals.advance)} awaiting payment.`]
      .filter(Boolean)
      .join('\n')

    const reference = await createOnlineBooking({
      email,
      travellerName: input.customer.name.trim(),
      phone,
      tripSlug: journey.tripSlug,
      departureSlug: journey.departureSlug,
      tripTitle: journey.title,
      packageName: pkg.name,
      destination: journey.destination,
      travelDate,
      duration: journey.duration,
      travellers: input.travellers,
      pricePerPerson: totals.pricePerPerson,
      totalAmount: totals.total,
      advanceAmount: totals.advance,
      currency: PAYMENT_CURRENCY,
      paymentProvider: DEFAULT_PAYMENT_PROVIDER,
      balanceDueDate,
      notes,
    })

    return NextResponse.json(
      {
        booking: {
          reference,
          status: 'pending_payment',
          paymentStatus: 'awaiting_payment',
          travellerName: input.customer.name.trim(),
          email,
          journeyTitle: journey.title,
          destination: journey.destination,
          duration: journey.duration,
          packageName: pkg.name,
          travelDate,
          departureDate: journey.departureDate,
          travellers: input.travellers,
          pricePerPerson: totals.pricePerPerson,
          totalAmount: totals.total,
          advanceAmount: totals.advance,
          balanceAmount: totals.balance,
          balanceDueDate,
          currency: PAYMENT_CURRENCY,
        },
        payment: {
          provider: DEFAULT_PAYMENT_PROVIDER,
          purpose: 'advance',
          amount: totals.advance,
          currency: PAYMENT_CURRENCY,
          status: 'awaiting_payment',
          onlineCheckoutReady: isPaymentGatewayReady(),
        },
      },
      { status: 201, headers: NO_STORE },
    )
  } catch (error) {
    console.error('[v0] booking create failed:', error instanceof Error ? error.message : error)
    return fail('server_error', 500)
  }
}
