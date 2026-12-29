'use client'

import { useId, type RefObject } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Check,
  CircleAlert,
  Clock,
  MapPin,
  MessageCircle,
  Printer,
  RotateCcw,
  UserRound,
  Users,
} from 'lucide-react'
import {
  BOOKING_STATUS_LABELS,
  PAYMENT_STATE_LABELS,
  bookingStatusTone,
  daysUntil,
  formatBookingDate,
  formatInr,
  getJourneyStage,
  getPaymentState,
  teamWhatsAppUrl,
  type BookingStatus,
  type PublicBooking,
} from '@/lib/booking-format'

type Props = {
  booking: PublicBooking
  headingRef: RefObject<HTMLHeadingElement | null>
  onReset: () => void
}

const FULL_JOURNEY = ['Booking confirmed', 'Advance received', 'Paid in full', 'Documents ready', 'Travelled']
const SIMPLE_JOURNEY = ['Booking confirmed', 'Documents ready', 'Travelled']

function journeyFor(booking: PublicBooking) {
  if (booking.totalAmount !== null || booking.paidAmount > 0) {
    return { steps: FULL_JOURNEY, stage: getJourneyStage(booking) }
  }
  const stageByStatus: Record<BookingStatus, number> = {
    pending_payment: 1,
    enquiry: 0,
    confirmed: 1,
    documents_ready: 2,
    completed: 3,
    cancelled: 0,
  }
  return { steps: SIMPLE_JOURNEY, stage: stageByStatus[booking.status] ?? 0 }
}

function countdownFor(travelDate: string | null, status: BookingStatus) {
  if (!travelDate || status === 'completed' || status === 'cancelled') return ''
  const days = daysUntil(travelDate)
  if (days === null || days < 0) return ''
  if (days === 0) return 'Departs today'
  return days === 1 ? '1 day to go' : `${days} days to go`
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, (match) => `\\${match}`)
}

function downloadCalendarInvite(booking: PublicBooking) {
  if (!booking.travelDate) return
  const start = booking.travelDate.replace(/-/g, '')
  const endDate = new Date(`${booking.travelDate}T00:00:00`)
  endDate.setDate(endDate.getDate() + 1)
  const end = `${endDate.getFullYear()}${String(endDate.getMonth() + 1).padStart(2, '0')}${String(endDate.getDate()).padStart(2, '0')}`
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JustTravel360//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.reference}@justtravel360.in`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${escapeIcs(`Trip to ${booking.destination} - JustTravel360 (${booking.reference})`)}`,
    `DESCRIPTION:${escapeIcs(`${booking.tripTitle} | ${booking.travellers} traveller(s) | Booking reference ${booking.reference}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `justtravel360-${booking.reference}.ics`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function BookingDossier({ booking, headingRef, onReset }: Props) {
  const id = useId()
  const cancelled = booking.status === 'cancelled'
  const tracksPayments = booking.totalAmount !== null || booking.paidAmount > 0
  const { steps, stage } = journeyFor(booking)
  const paymentState = getPaymentState(booking)
  const total = booking.totalAmount ?? 0
  const balance = Math.max(total - booking.paidAmount, 0)
  const paidPercent = total > 0 ? Math.min(100, Math.round((booking.paidAmount / total) * 100)) : 0
  const travelDateLabel = formatBookingDate(booking.travelDate)
  const balanceDueLabel = formatBookingDate(booking.balanceDueDate)
  const countdown = countdownFor(booking.travelDate, booking.status)
  const travellerLabel = `${booking.travellers} ${booking.travellers === 1 ? 'traveller' : 'travellers'}`
  const paymentTone = paymentState === 'paid' ? 'go' : paymentState === 'advance_paid' ? 'wait' : 'quiet'
  const whatsappUrl = teamWhatsAppUrl(
    `Hello JustTravel360, I need a hand with my booking ${booking.reference} (${booking.tripTitle}).`,
  )

  return (
    <article className="bk-dossier" aria-labelledby={`${id}-title`}>
      <header className="bk-ticket-head">
        <div className="bk-ticket-id">
          <span className="bk-ticket-label">Booking reference</span>
          <span className="bk-ticket-ref">{booking.reference}</span>
        </div>
        <div className="bk-ticket-side">
          <span className={`bk-pill bk-pill--${bookingStatusTone(booking.status)}`}>
            {BOOKING_STATUS_LABELS[booking.status]}
          </span>
          {countdown ? <span className="bk-countdown">{countdown}</span> : null}
        </div>
      </header>
      <div className="bk-perf" aria-hidden="true" />

      <div className="bk-ticket-body">
        <section className="bk-trip" aria-labelledby={`${id}-title`}>
          {booking.tripImage ? (
            <div className="bk-trip-media">
              <img src={booking.tripImage} alt="" width={128} height={128} loading="lazy" />
            </div>
          ) : null}
          <div className="bk-trip-info">
            <h3 className="bk-trip-title" id={`${id}-title`} tabIndex={-1} ref={headingRef}>
              {booking.tripTitle}
            </h3>
            <p className="bk-trip-dest">
              <MapPin size={15} aria-hidden="true" /> {booking.destination}
            </p>
            <dl className="bk-facts">
              <div>
                <dt>
                  <CalendarDays size={15} aria-hidden="true" /> Travel date
                </dt>
                <dd>{travelDateLabel || 'To be scheduled'}</dd>
              </div>
              <div>
                <dt>
                  <Clock size={15} aria-hidden="true" /> Duration
                </dt>
                <dd>{booking.duration || 'Shared by our team'}</dd>
              </div>
              <div>
                <dt>
                  <Users size={15} aria-hidden="true" /> Travellers
                </dt>
                <dd>{travellerLabel}</dd>
              </div>
              <div>
                <dt>
                  <UserRound size={15} aria-hidden="true" /> Lead traveller
                </dt>
                <dd>{booking.travellerName}</dd>
              </div>
              {booking.packageName ? (
                <div>
                  <dt>
                    <ArrowUpRight size={15} aria-hidden="true" /> Package
                  </dt>
                  <dd>{booking.packageName}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </section>

        {cancelled ? (
          <section className="bk-block" aria-labelledby={`${id}-cancelled`}>
            <h4 className="bk-block-title" id={`${id}-cancelled`}>
              Booking status
            </h4>
            <p className="bk-cancelled">
              <CircleAlert size={18} aria-hidden="true" />
              <span>This booking has been cancelled. If that is a surprise, message our team and we will look into it right away.</span>
            </p>
          </section>
        ) : (
          <section className="bk-block" aria-labelledby={`${id}-journey`}>
            <h4 className="bk-block-title" id={`${id}-journey`}>
              Where your booking stands
            </h4>
            <ol className="bk-steps">
              {steps.map((label, index) => {
                const stepState = index < stage ? 'done' : index === stage ? 'current' : 'upcoming'
                return (
                  <li
                    key={label}
                    className={`bk-step bk-step--${stepState}`}
                    aria-current={stepState === 'current' ? 'step' : undefined}
                  >
                    <span className="bk-step-marker" aria-hidden="true">
                      {stepState === 'done' ? <Check size={15} strokeWidth={3} /> : index + 1}
                    </span>
                    <span className="bk-step-label">
                      {label}
                      {stepState === 'done' ? <span className="sr-only"> (done)</span> : null}
                      {stepState === 'current' ? <span className="sr-only"> (in progress)</span> : null}
                    </span>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {tracksPayments ? (
          <section className="bk-block" aria-labelledby={`${id}-payments`}>
            <div className="bk-block-head">
              <h4 className="bk-block-title" id={`${id}-payments`}>
                Payments
              </h4>
              <span className={`bk-pill bk-pill--${paymentTone} bk-pill--on-light`}>{PAYMENT_STATE_LABELS[paymentState]}</span>
            </div>
            <dl className="bk-pay-grid">
              <div>
                <dt>Total</dt>
                <dd>{booking.totalAmount !== null ? formatInr(booking.totalAmount) : '—'}</dd>
              </div>
              <div>
                <dt>Received</dt>
                <dd>{formatInr(booking.paidAmount)}</dd>
              </div>
              <div>
                <dt>Balance</dt>
                <dd>{booking.totalAmount !== null ? formatInr(balance) : '—'}</dd>
              </div>
            </dl>
            {booking.totalAmount !== null && booking.totalAmount > 0 ? (
              <div
                className="bk-pay-bar"
                role="progressbar"
                aria-label="Share of the trip cost received"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={paidPercent}
              >
                <span style={{ width: `${paidPercent}%` }} />
              </div>
            ) : null}
            {cancelled ? (
              <p className="bk-pay-note">
                <CircleAlert size={15} aria-hidden="true" /> Any refund or credit for a cancelled booking follows our
                cancellation policy.
              </p>
            ) : booking.status === 'pending_payment' && booking.paidAmount < booking.advanceAmount ? (
              <p className="bk-pay-note">
                <Clock size={15} aria-hidden="true" />
                Booking amount of {formatInr(booking.advanceAmount)} is pending. Our team will share a secure payment
                link to confirm your seats.
              </p>
            ) : balance > 0 ? (
              <p className="bk-pay-note">
                <Clock size={15} aria-hidden="true" />
                {balanceDueLabel
                  ? `Balance of ${formatInr(balance)} is due by ${balanceDueLabel}.`
                  : `Balance of ${formatInr(balance)} is pending as per your payment plan.`}
              </p>
            ) : (
              <p className="bk-pay-note bk-pay-note--ok">
                <Check size={15} aria-hidden="true" /> Paid in full. Nothing more to pay.
              </p>
            )}
          </section>
        ) : null}

        {booking.notes ? (
          <section className="bk-block" aria-labelledby={`${id}-notes`}>
            <h4 className="bk-block-title" id={`${id}-notes`}>
              A note from our team
            </h4>
            <p className="bk-notes">{booking.notes}</p>
          </section>
        ) : null}

        <div className="bk-actions">
          {booking.travelDate ? (
            <button type="button" className="bk-btn bk-btn--primary" onClick={() => downloadCalendarInvite(booking)}>
              <CalendarPlus size={17} aria-hidden="true" /> Add travel date to calendar
            </button>
          ) : null}
          <a
            className="bk-btn bk-btn--quiet"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={17} aria-hidden="true" /> Message our team
          </a>
          <button type="button" className="bk-btn bk-btn--quiet" onClick={() => window.print()}>
            <Printer size={17} aria-hidden="true" /> Print details
          </button>
        </div>

        <div className="bk-actions-foot">
          {booking.tripSlug ? (
            <Link className="bk-text-link" href={`/trips/${booking.tripSlug}`}>
              View the full trip page <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          ) : null}
          <button type="button" className="bk-text-link" onClick={onReset}>
            <RotateCcw size={15} aria-hidden="true" /> Search another booking
          </button>
        </div>
      </div>
    </article>
  )
}
