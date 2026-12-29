'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import {
  BOOKING_EMAIL_PATTERN,
  CUSTOM_TRIP_OPTION,
  isBookingStatus,
  type BookingStatus,
} from '@/lib/booking-format'
import { createBooking, removeBooking, updateBookingStatus } from '@/lib/bookings'
import { getTrips } from '@/lib/cms'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'
import {
  beginTeamSession,
  endTeamSession,
  hasTeamSession,
  isTeamDeskConfigured,
  verifyTeamPassphrase,
} from '@/lib/team-auth'

export type SignInState = { error: string } | null
export type CreateBookingState = { status: 'success' | 'error'; message: string } | null
export type RowActionResult = { ok: boolean; message?: string }

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const AMOUNT_PATTERN = /^\d{1,9}(\.\d{1,2})?$/

const createSchema = z.object({
  travellerName: z.string().trim().min(2, 'Enter the lead traveller\u2019s name.').max(120, 'That name is too long.'),
  email: z
    .string()
    .trim()
    .max(254, 'That email is too long.')
    .regex(BOOKING_EMAIL_PATTERN, 'Enter a valid booking email, like name@example.com.'),
  phone: z.string().trim().max(30, 'That phone number is too long.'),
  tripSlug: z.string().trim().max(120),
  tripTitle: z.string().trim().max(160),
  destination: z.string().trim().max(120),
  duration: z.string().trim().max(60),
  travelDate: z.string().trim(),
  travellers: z.coerce
    .number()
    .int('Travellers must be a whole number.')
    .min(1, 'There must be at least one traveller.')
    .max(60, 'For more than 60 travellers, create separate bookings.'),
  status: z.enum(['pending_payment', 'enquiry', 'confirmed', 'documents_ready', 'completed', 'cancelled']),
  totalAmount: z.string().trim(),
  paidAmount: z.string().trim(),
  balanceDueDate: z.string().trim(),
  notes: z.string().trim().max(2000, 'Keep notes under 2000 characters.'),
})

function readField(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function isValidDateString(value: string) {
  if (!DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function parseAmount(input: string, label: string): { value: number | null } | { error: string } {
  if (!input) return { value: null }
  if (!AMOUNT_PATTERN.test(input)) return { error: `${label} should be a number like 49998 or 49998.50.` }
  const value = Number(input)
  if (!Number.isFinite(value) || value < 0) return { error: `${label} should be a positive amount.` }
  return { value }
}

export async function signInTeam(_previous: SignInState, formData: FormData): Promise<SignInState> {
  if (!isTeamDeskConfigured()) {
    return { error: 'The desk passphrase is not configured on this project yet.' }
  }

  const requestHeaders = await headers()
  const limit = checkRateLimit(`team-signin:${clientIpFromHeaders(requestHeaders)}`, 8, 10 * 60 * 1000)
  if (!limit.ok) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60))
    return { error: `Too many attempts. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.` }
  }

  const passphrase = readField(formData, 'passphrase').trim()
  if (!passphrase) return { error: 'Enter the desk passphrase.' }
  if (passphrase.length > 256) return { error: 'That passphrase is too long.' }
  if (!verifyTeamPassphrase(passphrase)) return { error: 'That passphrase is not right. Try again.' }

  await beginTeamSession()
  redirect('/booking/team')
}

export async function signOutTeam() {
  await endTeamSession()
  redirect('/booking/team')
}

export async function createTeamBooking(_previous: CreateBookingState, formData: FormData): Promise<CreateBookingState> {
  if (!(await hasTeamSession())) {
    return { status: 'error', message: 'Your desk session has expired. Reload the page and sign in again.' }
  }

  const parsed = createSchema.safeParse({
    travellerName: readField(formData, 'travellerName'),
    email: readField(formData, 'email'),
    phone: readField(formData, 'phone'),
    tripSlug: readField(formData, 'tripSlug'),
    tripTitle: readField(formData, 'tripTitle'),
    destination: readField(formData, 'destination'),
    duration: readField(formData, 'duration'),
    travelDate: readField(formData, 'travelDate'),
    travellers: readField(formData, 'travellers'),
    status: readField(formData, 'status'),
    totalAmount: readField(formData, 'totalAmount'),
    paidAmount: readField(formData, 'paidAmount'),
    balanceDueDate: readField(formData, 'balanceDueDate'),
    notes: readField(formData, 'notes'),
  })

  if (!parsed.success) {
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Check the booking details and try again.' }
  }
  const input = parsed.data

  if (input.travelDate && !isValidDateString(input.travelDate)) {
    return { status: 'error', message: 'The travel date is not valid.' }
  }
  if (input.balanceDueDate && !isValidDateString(input.balanceDueDate)) {
    return { status: 'error', message: 'The balance due date is not valid.' }
  }

  const total = parseAmount(input.totalAmount, 'Trip total')
  if ('error' in total) return { status: 'error', message: total.error }
  const paid = parseAmount(input.paidAmount, 'Amount received')
  if ('error' in paid) return { status: 'error', message: paid.error }
  const paidValue = paid.value ?? 0
  if (total.value !== null && paidValue > total.value) {
    return { status: 'error', message: 'Amount received cannot be more than the trip total.' }
  }

  let trip: { tripSlug: string | null; tripTitle: string; destination: string; duration: string | null }
  if (input.tripSlug && input.tripSlug !== CUSTOM_TRIP_OPTION) {
    const trips = await getTrips()
    const match = trips.find((item) => item.slug === input.tripSlug)
    if (!match) {
      return { status: 'error', message: 'That trip is no longer listed. Pick another trip or choose Custom.' }
    }
    trip = {
      tripSlug: match.slug,
      tripTitle: match.data.title,
      destination: match.data.location,
      duration: match.data.duration || null,
    }
  } else if (input.tripSlug === CUSTOM_TRIP_OPTION) {
    if (input.tripTitle.length < 2) return { status: 'error', message: 'Enter the trip name for a custom booking.' }
    if (input.destination.length < 2) {
      return { status: 'error', message: 'Enter the destination for a custom booking.' }
    }
    trip = {
      tripSlug: null,
      tripTitle: input.tripTitle,
      destination: input.destination,
      duration: input.duration || null,
    }
  } else {
    return { status: 'error', message: 'Choose the trip this booking is for.' }
  }

  try {
    const reference = await createBooking({
      email: input.email.toLowerCase(),
      travellerName: input.travellerName,
      phone: input.phone || null,
      ...trip,
      travelDate: input.travelDate || null,
      travellers: input.travellers,
      status: input.status as BookingStatus,
      totalAmount: total.value === null ? null : total.value.toFixed(2),
      paidAmount: paidValue.toFixed(2),
      balanceDueDate: input.balanceDueDate || null,
      notes: input.notes || null,
    })
    revalidatePath('/booking/team')
    return { status: 'success', message: `Booking ${reference} created. Share the reference and email with the traveller.` }
  } catch (error) {
    console.error('[v0] team booking create failed:', error instanceof Error ? error.message : error)
    return { status: 'error', message: 'Something went wrong while saving. Please try again.' }
  }
}

export async function updateTeamBookingStatus(id: string, status: string): Promise<RowActionResult> {
  if (!(await hasTeamSession())) return { ok: false, message: 'Session expired. Reload and sign in again.' }
  if (!UUID_PATTERN.test(id) || !isBookingStatus(status)) return { ok: false, message: 'That update was not valid.' }

  try {
    await updateBookingStatus(id, status)
    revalidatePath('/booking/team')
    return { ok: true }
  } catch (error) {
    console.error('[v0] team booking status update failed:', error instanceof Error ? error.message : error)
    return { ok: false, message: 'Could not update the status. Please try again.' }
  }
}

export async function deleteTeamBooking(id: string): Promise<RowActionResult> {
  if (!(await hasTeamSession())) return { ok: false, message: 'Session expired. Reload and sign in again.' }
  if (!UUID_PATTERN.test(id)) return { ok: false, message: 'That booking was not valid.' }

  try {
    await removeBooking(id)
    revalidatePath('/booking/team')
    return { ok: true }
  } catch (error) {
    console.error('[v0] team booking delete failed:', error instanceof Error ? error.message : error)
    return { ok: false, message: 'Could not delete the booking. Please try again.' }
  }
}
