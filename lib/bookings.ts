import { randomInt } from 'node:crypto'
import { and, desc, eq, sql } from 'drizzle-orm'
import { getTrips } from '@/lib/cms'
import { db } from '@/lib/db'
import { bookings, type NewBooking } from '@/lib/db/schema'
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
      destination: bookings.destination,
      travelDate: bookings.travelDate,
      duration: bookings.duration,
      travellers: bookings.travellers,
      status: bookings.status,
      totalAmount: bookings.totalAmount,
      paidAmount: bookings.paidAmount,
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
  destination: string
  travelDate: string | null
  duration: string | null
  travellers: number
  status: string
  totalAmount: string | null
  paidAmount: string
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
      destination: bookings.destination,
      travelDate: bookings.travelDate,
      duration: bookings.duration,
      travellers: bookings.travellers,
      status: bookings.status,
      totalAmount: bookings.totalAmount,
      paidAmount: bookings.paidAmount,
      balanceDueDate: bookings.balanceDueDate,
      notes: bookings.notes,
      createdAt: bookings.createdAt,
    })
    .from(bookings)
    .orderBy(desc(bookings.createdAt))
    .limit(200)
}

function isUniqueViolation(error: unknown) {
  const candidate = error as { code?: string; cause?: { code?: string } } | null
  return candidate?.code === '23505' || candidate?.cause?.code === '23505'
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

export async function updateBookingStatus(id: string, status: BookingStatus) {
  await db.update(bookings).set({ status, updatedAt: sql`now()` }).where(eq(bookings.id, id))
}

export async function removeBooking(id: string) {
  await db.delete(bookings).where(eq(bookings.id, id))
}
