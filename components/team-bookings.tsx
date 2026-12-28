'use client'

import { useActionState, useEffect, useRef, useState, useTransition } from 'react'
import { CircleAlert, Plus } from 'lucide-react'
import {
  createTeamBooking,
  deleteTeamBooking,
  updateTeamBookingStatus,
  type CreateBookingState,
} from '@/app/booking/team/actions'
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  CUSTOM_TRIP_OPTION,
  bookingStatusTone,
  formatBookingDate,
  formatInr,
  getPaymentState,
  isBookingStatus,
} from '@/lib/booking-format'
import type { TeamBooking } from '@/lib/bookings'

export type TeamTripOption = { slug: string; title: string; location: string }

type Props = {
  bookings: TeamBooking[]
  trips: TeamTripOption[]
}

export function TeamBookings({ bookings, trips }: Props) {
  return (
    <>
      <section className="bk-team-panel" aria-labelledby="team-new-title">
        <h2 id="team-new-title">Add a booking</h2>
        <NewBookingForm trips={trips} />
      </section>

      <section className="bk-team-panel" aria-labelledby="team-list-title">
        <h2 id="team-list-title">Bookings on file</h2>
        {bookings.length === 0 ? (
          <p className="bk-team-empty">
            No bookings yet. Add the first one on the left and share its reference and email with the traveller.
          </p>
        ) : (
          <ul className="bk-team-list">
            {bookings.map((booking) => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

function NewBookingForm({ trips }: { trips: TeamTripOption[] }) {
  const [state, formAction, creating] = useActionState(createTeamBooking, null as CreateBookingState)
  const [tripChoice, setTripChoice] = useState('')
  const [formKey, setFormKey] = useState(0)
  const isCustom = tripChoice === CUSTOM_TRIP_OPTION
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state?.status !== 'success') return
    formRef.current?.reset()
    setTripChoice('')
    setFormKey((key) => key + 1)
  }, [state])

  return (
    <form key={formKey} ref={formRef} action={formAction} className="bk-team-form" noValidate>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-name">
          Lead traveller
        </label>
        <input id="tb-name" name="travellerName" className="bk-input" required maxLength={120} autoComplete="off" />
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-email">
          Booking email
        </label>
        <input
          id="tb-email"
          name="email"
          type="email"
          className="bk-input"
          required
          maxLength={254}
          autoComplete="off"
          inputMode="email"
        />
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-phone">
          Phone (optional)
        </label>
        <input id="tb-phone" name="phone" className="bk-input" maxLength={30} autoComplete="off" inputMode="tel" />
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-trip">
          Trip
        </label>
        <select
          id="tb-trip"
          name="tripSlug"
          value={tripChoice}
          onChange={(event) => setTripChoice(event.target.value)}
          required
        >
          <option value="" disabled>
            Choose a trip…
          </option>
          {trips.map((trip) => (
            <option key={trip.slug} value={trip.slug}>
              {trip.title}
            </option>
          ))}
          <option value={CUSTOM_TRIP_OPTION}>Custom / other trip</option>
        </select>
      </div>

      {isCustom ? (
        <>
          <div className="bk-field">
            <label className="bk-label" htmlFor="tb-title">
              Trip name
            </label>
            <input id="tb-title" name="tripTitle" className="bk-input" required maxLength={160} autoComplete="off" />
          </div>
          <div className="bk-field">
            <label className="bk-label" htmlFor="tb-destination">
              Destination
            </label>
            <input
              id="tb-destination"
              name="destination"
              className="bk-input"
              required
              maxLength={120}
              autoComplete="off"
            />
          </div>
          <div className="bk-field">
            <label className="bk-label" htmlFor="tb-duration">
              Duration (optional)
            </label>
            <input
              id="tb-duration"
              name="duration"
              className="bk-input"
              maxLength={60}
              placeholder="5 days / 4 nights"
              autoComplete="off"
            />
          </div>
        </>
      ) : null}

      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-date">
          Travel date (optional)
        </label>
        <input id="tb-date" name="travelDate" type="date" className="bk-input" />
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-travellers">
          Travellers
        </label>
        <input
          id="tb-travellers"
          name="travellers"
          type="number"
          min={1}
          max={60}
          defaultValue={1}
          className="bk-input"
          required
        />
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-status">
          Booking status
        </label>
        <select id="tb-status" name="status" defaultValue="confirmed">
          {BOOKING_STATUSES.map((status) => (
            <option key={status} value={status}>
              {BOOKING_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-total">
          Trip total (₹, optional)
        </label>
        <input
          id="tb-total"
          name="totalAmount"
          className="bk-input"
          inputMode="decimal"
          placeholder="49998"
          autoComplete="off"
        />
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-paid">
          Amount received (₹)
        </label>
        <input
          id="tb-paid"
          name="paidAmount"
          className="bk-input"
          inputMode="decimal"
          placeholder="9998"
          autoComplete="off"
        />
      </div>
      <div className="bk-field">
        <label className="bk-label" htmlFor="tb-balance-date">
          Balance due date (optional)
        </label>
        <input id="tb-balance-date" name="balanceDueDate" type="date" className="bk-input" />
      </div>
      <div className="bk-field bk-field--wide">
        <label className="bk-label" htmlFor="tb-notes">
          Note for the traveller (optional)
        </label>
        <textarea
          id="tb-notes"
          name="notes"
          maxLength={2000}
          placeholder="Shown on the traveller’s Find Booking page."
        />
      </div>

      {state?.status === 'error' ? (
        <p className="bk-team-feedback bk-team-feedback--error" role="alert">
          {state.message}
        </p>
      ) : null}
      {state?.status === 'success' ? (
        <p className="bk-team-feedback bk-team-feedback--ok" role="status">
          {state.message}
        </p>
      ) : null}

      <button className="bk-submit" type="submit" disabled={creating}>
        <Plus size={18} aria-hidden="true" />
        <span>{creating ? 'Creating booking…' : 'Create booking'}</span>
      </button>
    </form>
  )
}

function BookingRow({ booking }: { booking: TeamBooking }) {
  const [status, setStatus] = useState(booking.status)
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()

  const currentStatus = isBookingStatus(booking.status) ? booking.status : 'confirmed'
  const paidAmount = Number(booking.paidAmount) || 0
  const totalAmount = booking.totalAmount === null ? null : Number(booking.totalAmount)
  const paymentState = getPaymentState({ totalAmount, paidAmount })
  const travelDate = formatBookingDate(booking.travelDate)

  function saveStatus() {
    setError('')
    startTransition(async () => {
      const result = await updateTeamBookingStatus(booking.id, status)
      if (!result.ok) {
        setError(result.message ?? 'Could not update the status.')
        setStatus(currentStatus)
      }
    })
  }

  function removeBooking() {
    const confirmed = window.confirm(
      `Delete booking ${booking.reference} for ${booking.travellerName}? This cannot be undone.`,
    )
    if (!confirmed) return
    setError('')
    startTransition(async () => {
      const result = await deleteTeamBooking(booking.id)
      if (!result.ok) setError(result.message ?? 'Could not delete the booking.')
    })
  }

  return (
    <li className="bk-team-row">
      <div className="bk-team-row-top">
        <span className="bk-team-row-ref">{booking.reference}</span>
        <span className={`bk-pill bk-pill--${bookingStatusTone(currentStatus)}`}>{BOOKING_STATUS_LABELS[currentStatus]}</span>
      </div>
      <div>
        <p className="bk-team-row-trip">{booking.tripTitle}</p>
        <p className="bk-team-row-who">
          {booking.travellerName} · {booking.email}
          {booking.phone ? ` · ${booking.phone}` : ''}
        </p>
      </div>
      <div className="bk-team-row-meta">
        <span>{booking.destination}</span>
        <span>{travelDate || 'No travel date'}</span>
        <span>
          {booking.travellers} {booking.travellers === 1 ? 'traveller' : 'travellers'}
        </span>
        <span>
          {paymentState === 'unpaid'
            ? 'Nothing received yet'
            : `${formatInr(paidAmount)} of ${totalAmount !== null ? formatInr(totalAmount) : 'plan'}`}
        </span>
      </div>
      <div className="bk-team-row-actions">
        <label className="sr-only" htmlFor={`tb-status-${booking.id}`}>
          Status for {booking.reference}
        </label>
        <select
          id={`tb-status-${booking.id}`}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          disabled={pending}
        >
          {BOOKING_STATUSES.map((option) => (
            <option key={option} value={option}>
              {BOOKING_STATUS_LABELS[option]}
            </option>
          ))}
        </select>
        <button type="button" className="bk-team-mini" onClick={saveStatus} disabled={pending || status === booking.status}>
          {pending ? 'Saving…' : 'Save status'}
        </button>
        <button type="button" className="bk-team-mini bk-team-mini--danger" onClick={removeBooking} disabled={pending}>
          Delete
        </button>
      </div>
      {error ? (
        <p className="bk-field-error" role="alert">
          <CircleAlert size={14} aria-hidden="true" /> {error}
        </p>
      ) : null}
    </li>
  )
}
