import { randomInt } from 'node:crypto'
import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { getTrips } from '@/lib/cms'
import { db } from '@/lib/db'
import { bookings, payments, type NewBooking } from '@/lib/db/schema'
import {
  BOOKING_REFERENCE_ALPHABET,
  BOOKING_REFERENCE_MIN,
  BOOKING_REFERENCE_PREFIX,
  type BookingStatus,
  type PublicBooking,
  isBookingStatus,
} from '@/lib/booking-format'

export function generateBookingReference() {
  let code = ''
  for (let index = 0; index < BOOKING_REFERENCE_MIN; index += 1) {
    code += BOOKING_REFERENCE_ALPHABET[randomInt(BOOKING_REFERENCE_ALPHABET.length)]
  }
  return `${BOOKING_REFERENCE_PREFIX}${code}`
}

/** Traveller-facing lookup: reference and the booking email must both match. */
export async function findBookingForTraveller(reference: string, email: string): Promise<PublicBooking | null> {
  const rows = await db
    .select({
      reference: bookings.reference,
      travellerName: bookings.travellerName,
      tripSlug: bookings.tripSlug,
      tripTitle: bookings.tripTitle,
      packageName: bookings.packageName,
      destination: bookings.destination,
      travelDate: bookings.travelDate,
      duration: bookings.duration,
      travellers: bookings.travellers,
      status: bookings.status,
      totalAmount: bookings.totalAmount,
      paidAmount: bookings.paidAmount,
      advanceAmount: bookings.advanceAmount,
      balanceDueDate: bookings.balanceDueDate,
      notes: bookings.notes,
    })
    .from(bookings)
    .where(and(eq(bookings.reference, reference), sql`lower(${bookings.email}) = ${email.trim().toLowerCase()}`))
    .limit(1)

  const row = rows[0]
  if (!row) return null

  let tripImage: string | null = null
  let tripSlug: string | null = null
  if (row.tripSlug) {
    try {
      const trip = (await getTrips()).find((item) => item.slug === row.tripSlug)
      tripImage = trip?.data.image ?? null
      tripSlug = trip ? row.tripSlug : null
    } catch {
      tripImage = null
      tripSlug = null
    }
  }

  return {
    ...row,
    tripSlug,
    status: isBookingStatus(row.status) ? row.status : 'confirmed',
    totalAmount: row.totalAmount === null ? null : Number(row.totalAmount),
    paidAmount: Number(row.paidAmount),
    advanceAmount: Number(row.advanceAmount),
    tripImage,
  }
}

export type TeamBooking = {
  id: string
  reference: string
  email: string
  travellerName: string
  phone: string | null
  tripSlug: string | null
  tripTitle: string
  packageName: string | null
  destination: string
  travelDate: string | null
  duration: string | null
  travellers: number
  status: string
  totalAmount: string | null
  paidAmount: string
  paymentStatus: string
  bookingSource: string
  balanceDueDate: string | null
  notes: string | null
  createdAt: Date
}

/** Team desk listing: every booking, newest first. */
export async function listBookings(): Promise<TeamBooking[]> {
  return db
    .select({
      id: bookings.id,
      reference: bookings.reference,
      email: bookings.email,
      travellerName: bookings.travellerName,
      phone: bookings.phone,
      tripSlug: bookings.tripSlug,
      tripTitle: bookings.tripTitle,
      packageName: bookings.packageName,
      destination: bookings.destination,
      travelDate: bookings.travelDate,
      duration: bookings.duration,
      travellers: bookings.travellers,
      status: bookings.status,
      totalAmount: bookings.totalAmount,
      paidAmount: bookings.paidAmount,
      paymentStatus: bookings.paymentStatus,
      bookingSource: bookings.bookingSource,
      balanceDueDate: bookings.balanceDueDate,
      notes: bookings.notes,
      createdAt: bookings.createdAt,
    })
    .from(bookings)
    .orderBy(desc(bookings.createdAt))
    .limit(200)
}

function isUniqueViolation(error: unknown) {
  const candidate = error as { code?: string; cause?: { code?: string; cause?: { code?: string } } } | null
  return candidate?.code === '23505' || candidate?.cause?.code === '23505' || candidate?.cause?.cause?.code === '23505'
}

export async function createBooking(details: Omit<NewBooking, 'reference'>) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateBookingReference()
    try {
      const [row] = await db
        .insert(bookings)
        .values({ ...details, reference })
        .returning({ reference: bookings.reference })
      return row.reference
    } catch (error) {
      if (isUniqueViolation(error)) continue
      throw error
    }
  }
  throw new Error('Could not allocate a booking reference')
}

export type OnlineBookingInput = {
  email: string
  travellerName: string
  phone: string
  tripSlug: string | null
  departureSlug: string | null
  tripTitle: string
  packageName: string
  destination: string
  travelDate: string | null
  duration: string | null
  travellers: number
  pricePerPerson: number
  totalAmount: number
  advanceAmount: number
  currency: string
  paymentProvider: string
  balanceDueDate: string | null
  notes: string | null
}

/**
 * Creates a website reservation awaiting its advance payment, together with the pending
 * advance ledger entry. The reference retry runs per transaction so a collision rolls
 * back cleanly before the next attempt.
 */
export async function createOnlineBooking(input: OnlineBookingInput) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateBookingReference()
    try {
      await db.transaction(async (tx) => {
        const [row] = await tx
          .insert(bookings)
          .values({
            reference,
            email: input.email,
            travellerName: input.travellerName,
            phone: input.phone,
            tripSlug: input.tripSlug,
            departureSlug: input.departureSlug,
            tripTitle: input.tripTitle,
            packageName: input.packageName,
            destination: input.destination,
            travelDate: input.travelDate,
            duration: input.duration,
            travellers: input.travellers,
            status: 'pending_payment',
            pricePerPerson: input.pricePerPerson.toFixed(2),
            totalAmount: input.totalAmount.toFixed(2),
            advanceAmount: input.advanceAmount.toFixed(2),
            paidAmount: '0',
            currency: input.currency,
            paymentStatus: 'awaiting_payment',
            paymentProvider: input.paymentProvider,
            bookingSource: 'website',
            balanceDueDate: input.balanceDueDate,
            notes: input.notes,
          })
          .returning({ id: bookings.id })

        await tx.insert(payments).values({
          bookingId: row.id,
          provider: input.paymentProvider,
          purpose: 'advance',
          amount: input.advanceAmount.toFixed(2),
          currency: input.currency,
          status: 'pending',
          notes: 'Booking amount due to confirm the reservation',
        })
      })
      return reference
    } catch (error) {
      if (isUniqueViolation(error)) continue
      throw error
    }
  }
  throw new Error('Could not allocate a booking reference')
}

export type PaymentBooking = {
  id: string
  reference: string
  email: string
  travellerName: string
  phone: string | null
  tripTitle: string
  packageName: string | null
  currency: string
  totalAmount: number | null
  paidAmount: number
  advanceAmount: number
  paymentStatus: string
  status: string
}

/** Used by the payment routes: the traveller must prove the reference and email together. */
export async function findBookingForPayment(reference: string, email: string): Promise<PaymentBooking | null> {
  const [row] = await db
    .select({
      id: bookings.id,
      reference: bookings.reference,
      email: bookings.email,
      travellerName: bookings.travellerName,
      phone: bookings.phone,
      tripTitle: bookings.tripTitle,
      packageName: bookings.packageName,
      currency: bookings.currency,
      totalAmount: bookings.totalAmount,
      paidAmount: bookings.paidAmount,
      advanceAmount: bookings.advanceAmount,
      paymentStatus: bookings.paymentStatus,
      status: bookings.status,
    })
    .from(bookings)
    .where(and(eq(bookings.reference, reference), sql`lower(${bookings.email}) = ${email.trim().toLowerCase()}`))
    .limit(1)

  if (!row) return null
  return {
    ...row,
    totalAmount: row.totalAmount === null ? null : Number(row.totalAmount),
    paidAmount: Number(row.paidAmount),
    advanceAmount: Number(row.advanceAmount),
  }
}

/** Stores the provider order against the booking and its pending advance ledger entry. */
export async function recordPaymentOrder(input: {
  bookingId: string
  provider: string
  purpose: 'advance' | 'balance'
  amount: number
  currency: string
  providerOrderId: string
}) {
  await db.transaction(async (tx) => {
    const [pending] = await tx
      .select({ id: payments.id })
      .from(payments)
      .where(
        and(
          eq(payments.bookingId, input.bookingId),
          eq(payments.purpose, input.purpose),
          eq(payments.status, 'pending'),
          isNull(payments.providerOrderId),
        ),
      )
      .limit(1)

    if (pending) {
      await tx
        .update(payments)
        .set({
          provider: input.provider,
          providerOrderId: input.providerOrderId,
          amount: input.amount.toFixed(2),
          currency: input.currency,
          updatedAt: sql`now()`,
        })
        .where(eq(payments.id, pending.id))
    } else {
      await tx.insert(payments).values({
        bookingId: input.bookingId,
        provider: input.provider,
        providerOrderId: input.providerOrderId,
        purpose: input.purpose,
        amount: input.amount.toFixed(2),
        currency: input.currency,
        status: 'pending',
      })
    }

    await tx
      .update(bookings)
      .set({
        paymentProvider: input.provider,
        paymentOrderId: input.providerOrderId,
        updatedAt: sql`now()`,
      })
      .where(eq(bookings.id, input.bookingId))
  })
}

/**
 * Applies a verified gateway payment exactly once. Returns applied=false when the order
 * was already captured so webhook retries and checkout verification stay idempotent.
 */
export async function applyCapturedPayment(input: {
  providerOrderId: string
  providerPaymentId: string
  amount: number
  method: string | null
}): Promise<{ applied: boolean; reference: string | null; paymentStatus: string | null }> {
  return db.transaction(async (tx) => {
    const [record] = await tx
      .select({
        paymentId: payments.id,
        paymentStatus: payments.status,
        paymentAmount: payments.amount,
        bookingId: bookings.id,
        reference: bookings.reference,
        bookingStatus: bookings.status,
        totalAmount: bookings.totalAmount,
        paidAmount: bookings.paidAmount,
      })
      .from(payments)
      .innerJoin(bookings, eq(payments.bookingId, bookings.id))
      .where(eq(payments.providerOrderId, input.providerOrderId))
      .limit(1)

    if (!record) return { applied: false, reference: null, paymentStatus: null }
    if (record.paymentStatus === 'captured') {
      return { applied: false, reference: record.reference, paymentStatus: null }
    }

    const expected = Number(record.paymentAmount)
    if (!Number.isFinite(input.amount) || Math.abs(expected - input.amount) > 0.01) {
      return { applied: false, reference: record.reference, paymentStatus: null }
    }

    const paid = Number(record.paidAmount) + input.amount
    const total = record.totalAmount === null ? null : Number(record.totalAmount)
    const paymentStatus = total !== null && total > 0 && paid >= total ? 'paid' : 'advance_paid'
    const bookingStatus: BookingStatus = record.bookingStatus === 'pending_payment' ? 'confirmed' : isBookingStatus(record.bookingStatus) ? record.bookingStatus : 'confirmed'

    await tx
      .update(payments)
      .set({
        status: 'captured',
        providerPaymentId: input.providerPaymentId,
        method: input.method,
        updatedAt: sql`now()`,
      })
      .where(eq(payments.id, record.paymentId))

    await tx
      .update(bookings)
      .set({
        paidAmount: paid.toFixed(2),
        paymentStatus,
        status: bookingStatus,
        updatedAt: sql`now()`,
      })
      .where(eq(bookings.id, record.bookingId))

    return { applied: true, reference: record.reference, paymentStatus }
  })
}

export async function markPaymentFailed(providerOrderId: string, reason: string | null) {
  await db
    .update(payments)
    .set({ status: 'failed', notes: reason, updatedAt: sql`now()` })
    .where(and(eq(payments.providerOrderId, providerOrderId), eq(payments.status, 'pending')))
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  await db.update(bookings).set({ status, updatedAt: sql`now()` }).where(eq(bookings.id, id))
}

export async function removeBooking(id: string) {
  await db.delete(bookings).where(eq(bookings.id, id))
}
