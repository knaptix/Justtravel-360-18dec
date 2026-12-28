export const BOOKING_REFERENCE_PREFIX = 'JT-'
export const BOOKING_REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
export const BOOKING_REFERENCE_MIN = 6
export const BOOKING_REFERENCE_MAX = 8

export type BookingStatus = 'enquiry' | 'confirmed' | 'documents_ready' | 'completed' | 'cancelled'
export type PaymentState = 'unpaid' | 'advance_paid' | 'paid'

export const BOOKING_STATUSES: BookingStatus[] = ['enquiry', 'confirmed', 'documents_ready', 'completed', 'cancelled']

export const CUSTOM_TRIP_OPTION = 'custom'

export type StatusTone = 'go' | 'wait' | 'quiet' | 'stop'

export function bookingStatusTone(status: BookingStatus): StatusTone {
  if (status === 'cancelled') return 'stop'
  if (status === 'enquiry') return 'wait'
  if (status === 'completed') return 'quiet'
  return 'go'
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  enquiry: 'Enquiry received',
  confirmed: 'Confirmed',
  documents_ready: 'Documents ready',
  completed: 'Trip completed',
  cancelled: 'Cancelled',
}

export const PAYMENT_STATE_LABELS: Record<PaymentState, string> = {
  unpaid: 'Awaiting advance',
  advance_paid: 'Advance received',
  paid: 'Paid in full',
}

export type PublicBooking = {
  reference: string
  travellerName: string
  tripSlug: string | null
  tripTitle: string
  tripImage: string | null
  destination: string
  travelDate: string | null
  duration: string | null
  travellers: number
  status: BookingStatus
  totalAmount: number | null
  paidAmount: number
  balanceDueDate: string | null
  notes: string | null
}

export const BOOKING_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Keeps only the code portion a traveller types (prefix is shown as a fixed field add-on). */
export function formatReferenceCodeInput(raw: string) {
  let cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  // Pasting a full reference ("JT-4KX9Q2") should not duplicate the prefix.
  if (cleaned.startsWith('JT') && cleaned.length >= BOOKING_REFERENCE_MIN + 2) cleaned = cleaned.slice(2)
  return cleaned.slice(0, BOOKING_REFERENCE_MAX)
}

/** Returns the canonical "JT-XXXXXX" reference, or '' when the input cannot be a valid reference. */
export function normalizeBookingReference(raw: string) {
  const code = formatReferenceCodeInput(raw)
  if (code.length < BOOKING_REFERENCE_MIN) return ''
  return `${BOOKING_REFERENCE_PREFIX}${code}`
}

export function bookingReferenceCode(reference: string) {
  return reference.startsWith(BOOKING_REFERENCE_PREFIX) ? reference.slice(BOOKING_REFERENCE_PREFIX.length) : reference
}

export function isBookingStatus(value: string): value is BookingStatus {
  return (BOOKING_STATUSES as string[]).includes(value)
}

export function getPaymentState(booking: Pick<PublicBooking, 'totalAmount' | 'paidAmount'>): PaymentState {
  if (booking.totalAmount !== null && booking.totalAmount > 0 && booking.paidAmount >= booking.totalAmount) return 'paid'
  return booking.paidAmount > 0 ? 'advance_paid' : 'unpaid'
}

/** Progress stage used by the journey rail: 0 = not confirmed yet, 5 = travelled. */
export function getJourneyStage(booking: Pick<PublicBooking, 'status' | 'totalAmount' | 'paidAmount'>) {
  if (booking.status === 'enquiry') return 0
  if (booking.status === 'completed') return 5
  if (booking.status === 'documents_ready') return 4
  if (getPaymentState(booking) === 'paid') return 3
  if (getPaymentState(booking) === 'advance_paid') return 2
  return 1
}

export function formatBookingDate(value: string | null, options: Intl.DateTimeFormatOptions = {}) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...options }).format(date)
}

export function formatInr(value: number | null | undefined) {
  if (value === null || value === undefined) return ''
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
}

export function daysUntil(value: string | null, today = new Date()) {
  if (!value) return null
  const target = new Date(`${value}T00:00:00`)
  if (Number.isNaN(target.getTime())) return null
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((target.getTime() - start.getTime()) / 86_400_000)
}

export function teamWhatsAppUrl(message: string, number = '917039673096') {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
