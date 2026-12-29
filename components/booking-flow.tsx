'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CircleAlert,
  Clock3,
  Loader2,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import type { BookableJourney } from '@/lib/booking-catalog'
import {
  BOOKING_ADVANCE_AMOUNT,
  BOOKING_EMAIL_PATTERN,
  BOOKING_PHONE_PATTERN,
  MAX_TRAVELLERS,
  computeBookingTotals,
  formatInr,
  normalizePhone,
  teamWhatsAppUrl,
  todayInIndia,
} from '@/lib/booking-format'

type BookingConfirmation = {
  reference: string
  status: string
  paymentStatus: string
  travellerName: string
  email: string
  journeyTitle: string
  destination: string
  duration: string
  packageName: string
  travelDate: string | null
  departureDate: string | null
  travellers: number
  pricePerPerson: number
  totalAmount: number
  advanceAmount: number
  balanceAmount: number
  balanceDueDate: string | null
  currency: string
}

type CustomerDetails = {
  name: string
  email: string
  phone: string
  notes: string
}

type Props = {
  catalog: BookableJourney[]
  initialJourneyKey: string
  initialPackageId: string
  initialTravellers?: number
}

const STEPS = ['Journey', 'Traveller details', 'Review & pay', 'Confirmed']
const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

function parseDate(value: string) {
  return new Date(`${value}T12:00:00+05:30`)
}

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(parseDate(value))
}

function maxTravellersFor(journey: BookableJourney) {
  if (journey.kind === 'departure' && journey.seatsAvailable !== null) {
    return Math.max(1, Math.min(MAX_TRAVELLERS, journey.seatsAvailable))
  }
  return MAX_TRAVELLERS
}

function apiErrorCopy(error: unknown, status: number, seatsAvailable?: unknown): string {
  if (error === 'rate_limited' || status === 429) {
    return 'Too many attempts. Please wait a few minutes and try again.'
  }
  if (error === 'seats_unavailable') {
    return typeof seatsAvailable === 'number'
      ? `Only ${seatsAvailable} ${seatsAvailable === 1 ? 'seat remains' : 'seats remain'} on this departure. Reduce travellers or pick another date.`
      : 'Those seats were just taken. Reduce travellers or pick another date.'
  }
  if (error === 'journey_unavailable') {
    return 'That journey is no longer available online. Choose another journey or message our team.'
  }
  if (error === 'invalid_input' || error === 'invalid_date') {
    return 'Please double-check the traveller details and try again.'
  }
  return 'Something went wrong while reserving your journey. Please try again or message our team on WhatsApp.'
}

export function BookingFlow({ catalog, initialJourneyKey, initialPackageId, initialTravellers = 1 }: Props) {
  const firstJourney = catalog.find((journey) => journey.key === initialJourneyKey) ?? catalog[0]
  const firstPackage =
    firstJourney?.packages.find((item) => item.id === initialPackageId) ??
    firstJourney?.packages.find((item) => item.isStarting) ??
    firstJourney?.packages[0]

  const [step, setStep] = useState(1)
  const [journeyKey, setJourneyKey] = useState(firstJourney?.key ?? '')
  const [packageId, setPackageId] = useState(firstPackage?.id ?? '')
  const [travellers, setTravellers] = useState(() =>
    firstJourney ? Math.min(Math.max(initialTravellers, 1), maxTravellersFor(firstJourney)) : 1,
  )
  const [preferredDate, setPreferredDate] = useState('')
  const [customer, setCustomer] = useState<CustomerDetails>({ name: '', email: '', phone: '', notes: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDetails, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const lastStepRef = useRef(step)
  const today = todayInIndia()

  const journey = catalog.find((item) => item.key === journeyKey) ?? firstJourney
  const pkg = journey
    ? journey.packages.find((item) => item.id === packageId) ??
      journey.packages.find((item) => item.isStarting) ??
      journey.packages[0]
    : undefined

  const totals = useMemo(
    () => computeBookingTotals(pkg?.price ?? 0, travellers),
    [pkg?.price, travellers],
  )

  useEffect(() => {
    if (lastStepRef.current !== step) {
      lastStepRef.current = step
      headingRef.current?.focus()
    }
  }, [step])

  if (!journey || !pkg) {
    return (
      <div className="wrap jt-book-shell">
        <div className="jt-book-empty">
          <h2>No journeys are open for online booking right now.</h2>
          <p>Tell our team where you would like to go and we will share current options and prices.</p>
          <Link className="jt-button jt-button-navy" href="/departures">
            Back to fixed departures <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }

  const maxTravellers = maxTravellersFor(journey)
  const departureJourneys = catalog.filter((item) => item.kind === 'departure')
  const tripJourneys = catalog.filter((item) => item.kind === 'trip')
  const stepNumber = Math.min(step, 3)
  const whatsappUrl = teamWhatsAppUrl('Hello JustTravel360, I would like help completing my booking.')

  function chooseJourney(nextKey: string) {
    const next = catalog.find((item) => item.key === nextKey)
    if (!next) return
    const nextPackage = next.packages.find((item) => item.isStarting) ?? next.packages[0]
    setJourneyKey(next.key)
    setPackageId(nextPackage?.id ?? '')
    setTravellers((current) => Math.min(Math.max(current, 1), maxTravellersFor(next)))
    setPreferredDate('')
    setSubmitError('')
  }

  function updateCustomer(field: keyof CustomerDetails, value: string) {
    setCustomer((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validateCustomer() {
    const next: Partial<Record<keyof CustomerDetails, string>> = {}
    const name = customer.name.trim()
    if (name.length < 2) next.name = 'Enter the lead traveller’s full name.'
    else if (name.length > 120) next.name = 'Keep the name under 120 characters.'

    const email = customer.email.trim().toLowerCase()
    if (!BOOKING_EMAIL_PATTERN.test(email) || email.length > 254) {
      next.email = 'Enter a valid email address, like name@example.com.'
    }

    const phone = normalizePhone(customer.phone)
    if (!BOOKING_PHONE_PATTERN.test(phone)) {
      next.phone = 'Enter a valid phone number, including the country code if outside India.'
    }

    if (customer.notes.trim().length > 1000) next.notes = 'Keep notes under 1000 characters.'

    setErrors(next)
    if (Object.keys(next).length > 0) {
      const firstField = (['name', 'email', 'phone', 'notes'] as const).find((field) => next[field])
      if (firstField) document.getElementById(`booking-${firstField}`)?.focus()
      return false
    }
    return true
  }

  async function submitBooking() {
    if (submitting || !journey || !pkg) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          journeyKey: journey.key,
          packageId: pkg.id,
          travellers,
          preferredDate: journey.kind === 'trip' ? preferredDate : undefined,
          customer: {
            name: customer.name.trim(),
            email: customer.email.trim().toLowerCase(),
            phone: normalizePhone(customer.phone),
            notes: customer.notes.trim(),
          },
        }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        setSubmitError(apiErrorCopy(data?.error, response.status, data?.seatsAvailable))
        return
      }
      setConfirmation(data.booking as BookingConfirmation)
      setStep(4)
    } catch {
      setSubmitError('We could not reach the booking service. Check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const native = event.nativeEvent as SubmitEvent & { isComposing?: boolean; keyCode?: number }
    if (native.isComposing || native.keyCode === 229 || submitting) return
    if (step === 1) {
      setStep(2)
      return
    }
    if (step === 2) {
      if (validateCustomer()) setStep(3)
      return
    }
    if (step === 3) void submitBooking()
  }

  function resetFlow() {
    setConfirmation(null)
    setSubmitError('')
    setCustomer({ name: '', email: '', phone: '', notes: '' })
    setPreferredDate('')
    setErrors({})
    setStep(1)
  }

  const dateLabel =
    journey.kind === 'departure' && journey.departureDate
      ? formatLongDate(journey.departureDate)
      : preferredDate
        ? formatLongDate(preferredDate)
        : 'To be confirmed'

  return (
    <div className="wrap jt-book-shell">
      <ol className="jt-book-steps" aria-label="Booking progress">
        {STEPS.map((label, index) => {
          const position = index + 1
          const state = position < step ? 'done' : position === step ? 'current' : 'upcoming'
          return (
            <li
              key={label}
              className={`jt-book-stepmark is-${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className="jt-book-stepmark-num" aria-hidden="true">
                {state === 'done' ? <Check size={14} strokeWidth={3} /> : position}
              </span>
              <span className="jt-book-stepmark-label">
                {label}
                {state === 'done' ? <span className="sr-only"> (completed)</span> : null}
                {state === 'current' ? <span className="sr-only"> (current step)</span> : null}
              </span>
            </li>
          )
        })}
      </ol>

      {step === 4 && confirmation ? (
        <ConfirmationView confirmation={confirmation} onReset={resetFlow} headingRef={headingRef} />
      ) : (
        <div className="jt-book-layout">
          <form className="jt-book-card" onSubmit={handleFormSubmit} noValidate aria-busy={submitting}>
            {step === 1 ? (
              <div className="jt-book-step">
                <div className="jt-book-step-head">
                  <span className="jt-book-step-count">STEP 1 OF 3</span>
                  <h2 id="booking-step-title" ref={headingRef} tabIndex={-1}>
                    Choose your journey
                  </h2>
                  <p>
                    Pick a confirmed fixed departure or a flexible-date journey. The booking amount is always a flat{' '}
                    {ADVANCE_LABEL}, with the balance payable later.
                  </p>
                </div>

                <label className="jt-book-field">
                  <span>Journey</span>
                  <select value={journey.key} onChange={(event) => chooseJourney(event.currentTarget.value)}>
                    {departureJourneys.length > 0 ? (
                      <optgroup label="Fixed departure dates">
                        {departureJourneys.map((item) => (
                          <option key={item.key} value={item.key}>
                            {item.title} · {item.departureDate ? formatLongDate(item.departureDate) : ''} ·{' '}
                            {formatInr(item.priceFrom)}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                    {tripJourneys.length > 0 ? (
                      <optgroup label="Flexible-date journeys">
                        {tripJourneys.map((item) => (
                          <option key={item.key} value={item.key}>
                            {item.title} · from {formatInr(item.priceFrom)}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                  </select>
                </label>

                <div className="jt-book-journey">
                  <div className="jt-book-journey-media">
                    <Image src={journey.image} alt="" fill sizes="168px" />
                  </div>
                  <div className="jt-book-journey-info">
                    <span className="jt-book-journey-loc">
                      <MapPin size={13} aria-hidden="true" /> {journey.destination}
                    </span>
                    <strong className="jt-book-journey-title">{journey.title}</strong>
                    <p className="jt-book-journey-meta">
                      <span>
                        <Clock3 size={13} aria-hidden="true" /> {journey.duration}
                      </span>
                      {journey.kind === 'departure' && journey.departureDate ? (
                        <span>
                          <CalendarDays size={13} aria-hidden="true" /> {formatLongDate(journey.departureDate)}
                        </span>
                      ) : (
                        <span>
                          <CalendarDays size={13} aria-hidden="true" /> Flexible dates
                        </span>
                      )}
                      {journey.seatsAvailable !== null ? (
                        <span>
                          <UsersRound size={13} aria-hidden="true" /> {journey.seatsAvailable} seats left
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>

                {journey.packages.length > 1 ? (
                  <fieldset className="jt-book-packages">
                    <legend>Choose your package</legend>
                    <p className="jt-book-field-hint">
                      The places you visit stay the same — pick the stay category that suits you.
                    </p>
                    <div className="jt-book-package-list">
                      {journey.packages.map((item) => {
                        const active = item.id === pkg.id
                        return (
                          <label key={item.id} className={`jt-book-package${active ? ' is-selected' : ''}`}>
                            <input
                              type="radio"
                              name="package"
                              value={item.id}
                              checked={active}
                              onChange={() => setPackageId(item.id)}
                            />
                            <span className="jt-book-package-copy">
                              <strong>
                                {item.name}
                                {item.isStarting ? <em>Starting price</em> : null}
                              </strong>
                              {item.includes ? <small>{item.includes}</small> : null}
                            </span>
                            <span className="jt-book-package-price">
                              {formatInr(item.price)}
                              <small> / person</small>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                ) : null}

                <div className="jt-book-travellers">
                  <div>
                    <strong>Travellers</strong>
                    <small>
                      {journey.kind === 'departure' && journey.seatsAvailable !== null
                        ? `${journey.seatsAvailable} seats available on this departure`
                        : `Book up to ${MAX_TRAVELLERS} travellers online`}
                    </small>
                  </div>
                  <div className="jt-book-stepper" role="group" aria-label="Number of travellers">
                    <button
                      type="button"
                      aria-label="Remove one traveller"
                      onClick={() => setTravellers((current) => Math.max(1, current - 1))}
                      disabled={travellers <= 1}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <output aria-live="polite">{travellers}</output>
                    <button
                      type="button"
                      aria-label="Add one traveller"
                      onClick={() => setTravellers((current) => Math.min(maxTravellers, current + 1))}
                      disabled={travellers >= maxTravellers}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {journey.kind === 'trip' ? (
                  <label className="jt-book-field">
                    <span>
                      Preferred start date <em>optional</em>
                    </span>
                    <input
                      type="date"
                      min={today}
                      value={preferredDate}
                      onChange={(event) => setPreferredDate(event.currentTarget.value)}
                    />
                    <small className="jt-book-field-hint">
                      Flexible? Leave this blank and our team will confirm dates with you.
                    </small>
                  </label>
                ) : null}

                <div className="jt-book-actions">
                  <span className="jt-book-actions-spacer" />
                  <button type="submit" className="jt-button jt-button-gold jt-book-next">
                    Continue to traveller details <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="jt-book-step">
                <div className="jt-book-step-head">
                  <span className="jt-book-step-count">STEP 2 OF 3</span>
                  <h2 id="booking-step-title" ref={headingRef} tabIndex={-1}>
                    Who&apos;s travelling?
                  </h2>
                  <p>We use these details for your booking confirmation, payment link and travel documents.</p>
                </div>

                <div className="jt-book-fields">
                  <label className="jt-book-field" data-invalid={Boolean(errors.name)}>
                    <span>Full name</span>
                    <input
                      id="booking-name"
                      name="name"
                      autoComplete="name"
                      maxLength={120}
                      value={customer.name}
                      onChange={(event) => updateCustomer('name', event.currentTarget.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'booking-name-error' : undefined}
                      placeholder="As shown on your ID"
                    />
                    {errors.name ? (
                      <small className="jt-book-error" id="booking-name-error">
                        <CircleAlert size={13} aria-hidden="true" /> {errors.name}
                      </small>
                    ) : null}
                  </label>

                  <label className="jt-book-field" data-invalid={Boolean(errors.email)}>
                    <span>Email address</span>
                    <input
                      id="booking-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      maxLength={254}
                      value={customer.email}
                      onChange={(event) => updateCustomer('email', event.currentTarget.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'booking-email-error' : undefined}
                      placeholder="name@example.com"
                    />
                    {errors.email ? (
                      <small className="jt-book-error" id="booking-email-error">
                        <CircleAlert size={13} aria-hidden="true" /> {errors.email}
                      </small>
                    ) : (
                      <small className="jt-book-field-hint">Your booking reference and updates are sent here.</small>
                    )}
                  </label>

                  <label className="jt-book-field" data-invalid={Boolean(errors.phone)}>
                    <span>Phone number</span>
                    <input
                      id="booking-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={20}
                      value={customer.phone}
                      onChange={(event) => updateCustomer('phone', event.currentTarget.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'booking-phone-error' : undefined}
                      placeholder="+91 98765 43210"
                    />
                    {errors.phone ? (
                      <small className="jt-book-error" id="booking-phone-error">
                        <CircleAlert size={13} aria-hidden="true" /> {errors.phone}
                      </small>
                    ) : (
                      <small className="jt-book-field-hint">We share your payment link on WhatsApp too.</small>
                    )}
                  </label>

                  <label className="jt-book-field jt-book-field--wide" data-invalid={Boolean(errors.notes)}>
                    <span>
                      Anything we should know? <em>optional</em>
                    </span>
                    <textarea
                      id="booking-notes"
                      name="notes"
                      rows={3}
                      maxLength={1000}
                      value={customer.notes}
                      onChange={(event) => updateCustomer('notes', event.currentTarget.value)}
                      aria-invalid={Boolean(errors.notes)}
                      aria-describedby={errors.notes ? 'booking-notes-error' : undefined}
                      placeholder="Food preferences, room requests, a special occasion…"
                    />
                    {errors.notes ? (
                      <small className="jt-book-error" id="booking-notes-error">
                        <CircleAlert size={13} aria-hidden="true" /> {errors.notes}
                      </small>
                    ) : null}
                  </label>
                </div>

                <div className="jt-book-actions">
                  <button type="button" className="jt-book-back" onClick={() => setStep(1)}>
                    <ArrowLeft size={16} aria-hidden="true" /> Back
                  </button>
                  <button type="submit" className="jt-button jt-button-gold jt-book-next">
                    Review booking <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="jt-book-step">
                <div className="jt-book-step-head">
                  <span className="jt-book-step-count">STEP 3 OF 3</span>
                  <h2 id="booking-step-title" ref={headingRef} tabIndex={-1}>
                    Review &amp; reserve
                  </h2>
                  <p>Check your details and confirm your {formatInr(totals.advance)} booking amount.</p>
                </div>

                <section className="jt-book-review" aria-label="Journey and package">
                  <div className="jt-book-review-head">
                    <h3>Journey &amp; package</h3>
                    <button type="button" className="jt-book-edit" onClick={() => setStep(1)} disabled={submitting}>
                      Edit
                    </button>
                  </div>
                  <dl className="jt-book-review-list">
                    <div>
                      <dt>Journey</dt>
                      <dd>{journey.title}</dd>
                    </div>
                    <div>
                      <dt>Package</dt>
                      <dd>{pkg.name}</dd>
                    </div>
                    <div>
                      <dt>{journey.kind === 'departure' ? 'Departure' : 'Preferred start date'}</dt>
                      <dd>{dateLabel}</dd>
                    </div>
                    <div>
                      <dt>Travellers</dt>
                      <dd>
                        {travellers} {travellers === 1 ? 'traveller' : 'travellers'}
                      </dd>
                    </div>
                    <div>
                      <dt>Price per person</dt>
                      <dd>{formatInr(pkg.price)}</dd>
                    </div>
                  </dl>
                </section>

                <section className="jt-book-review" aria-label="Traveller details">
                  <div className="jt-book-review-head">
                    <h3>Traveller details</h3>
                    <button type="button" className="jt-book-edit" onClick={() => setStep(2)} disabled={submitting}>
                      Edit
                    </button>
                  </div>
                  <dl className="jt-book-review-list">
                    <div>
                      <dt>Lead traveller</dt>
                      <dd>{customer.name.trim()}</dd>
                    </div>
                    <div>
                      <dt>Email</dt>
                      <dd>{customer.email.trim().toLowerCase()}</dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>{normalizePhone(customer.phone)}</dd>
                    </div>
                    {customer.notes.trim() ? (
                      <div className="jt-book-review-wide">
                        <dt>Notes</dt>
                        <dd>{customer.notes.trim()}</dd>
                      </div>
                    ) : null}
                  </dl>
                </section>

                <fieldset className="jt-book-pay">
                  <legend>Booking amount</legend>
                  <label className="jt-book-pay-option">
                    <input type="radio" name="booking-payment" value="advance" checked readOnly />
                    <span className="jt-book-pay-copy">
                      <strong>Pay {formatInr(totals.advance)} now to reserve your seats</strong>
                      <small>
                        The balance of {formatInr(totals.balance)} is payable later, before departure.
                      </small>
                    </span>
                    <span className="jt-book-pay-badge">Fixed</span>
                  </label>
                  <div
                    className="jt-book-pay-methods"
                    aria-label="Payment methods supported once online payments are enabled"
                  >
                    <span>UPI, cards &amp; net banking</span>
                    <img src="/payment-razorpay.svg" alt="Razorpay" />
                    <img src="/payment-upi.svg" alt="UPI" />
                    <img src="/payment-visa.svg" alt="Visa" />
                    <img src="/payment-mastercard.svg" alt="Mastercard" />
                    <img src="/payment-rupay.svg" alt="RuPay" />
                  </div>
                  <p className="jt-book-pay-note">
                    <LockKeyhole size={14} aria-hidden="true" />
                    <span>
                      Secure online payments through Razorpay are being enabled. Confirm your reservation now and
                      we&apos;ll send a secure payment link for {formatInr(totals.advance)} on WhatsApp and email.
                    </span>
                  </p>
                </fieldset>

                {submitError ? (
                  <p className="jt-book-submit-error" role="alert">
                    <CircleAlert size={16} aria-hidden="true" /> {submitError}
                  </p>
                ) : null}

                <div className="jt-book-actions">
                  <button
                    type="button"
                    className="jt-book-back"
                    onClick={() => setStep(2)}
                    disabled={submitting}
                  >
                    <ArrowLeft size={16} aria-hidden="true" /> Back
                  </button>
                  <button type="submit" className="jt-button jt-button-gold jt-book-next" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="jt-book-spin" aria-hidden="true" /> Reserving your seats…
                      </>
                    ) : (
                      <>
                        Confirm reservation · {formatInr(totals.advance)} <ArrowRight size={16} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
                <p className="jt-book-terms">
                  By reserving, you agree to be contacted about this booking. Cancellation and refund terms are shared
                  with your confirmation before payment.
                </p>
              </div>
            ) : null}
          </form>

          <aside className="jt-book-summary" aria-label="Booking summary">
            <div className="jt-book-summary-media">
              <Image src={journey.image} alt="" fill sizes="(max-width: 960px) 100vw, 380px" />
              <span className="jt-book-summary-tag">{journey.kind === 'departure' ? 'Fixed departure' : 'Flexible dates'}</span>
            </div>
            <div className="jt-book-summary-body">
              <span className="jt-eyebrow">YOUR BOOKING</span>
              <h2>{journey.title}</h2>
              <p className="jt-book-summary-dest">
                <MapPin size={14} aria-hidden="true" /> {journey.destination} · {journey.duration}
              </p>
              <dl className="jt-book-summary-list">
                <div>
                  <dt>Package</dt>
                  <dd>{pkg.name}</dd>
                </div>
                <div>
                  <dt>{journey.kind === 'departure' ? 'Departure' : 'Start date'}</dt>
                  <dd>{dateLabel}</dd>
                </div>
                <div>
                  <dt>Travellers</dt>
                  <dd>{travellers}</dd>
                </div>
                <div>
                  <dt>Price per person</dt>
                  <dd>{formatInr(pkg.price)}</dd>
                </div>
                <div>
                  <dt>Trip total</dt>
                  <dd>{formatInr(totals.total)}</dd>
                </div>
              </dl>
              <div className="jt-book-summary-pay">
                <div>
                  <span>Pay now to reserve</span>
                  <strong>{formatInr(totals.advance)}</strong>
                </div>
                <div>
                  <span>Balance payable later</span>
                  <strong>{formatInr(totals.balance)}</strong>
                </div>
              </div>
              <p className="jt-book-summary-note">
                <ShieldCheck size={15} aria-hidden="true" /> Flat {ADVANCE_LABEL} booking amount. Balance payable later
                as confirmed by our team.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

function ConfirmationView({
  confirmation,
  onReset,
  headingRef,
}: {
  confirmation: BookingConfirmation
  onReset: () => void
  headingRef: React.RefObject<HTMLHeadingElement | null>
}) {
  const whatsappUrl = teamWhatsAppUrl(
    `Hello JustTravel360, I have just reserved booking ${confirmation.reference} (${confirmation.journeyTitle}) and would like to pay the ${formatInr(confirmation.advanceAmount)} booking amount.`,
  )
  const dateValue = confirmation.travelDate

  return (
    <section className="jt-book-confirm" aria-labelledby="booking-confirm-title">
      <header className="jt-book-confirm-head">
        <span className="jt-book-confirm-icon" aria-hidden="true">
          <Check size={26} strokeWidth={3} />
        </span>
        <span className="jt-eyebrow">RESERVATION RECEIVED</span>
        <h2 id="booking-confirm-title" ref={headingRef} tabIndex={-1}>
          Your journey is reserved.
        </h2>
        <p>
          We&apos;ve held your place on <strong>{confirmation.journeyTitle}</strong>. Save your booking reference —
          you&apos;ll need it with your email to look up this trip.
        </p>
        <div className="jt-book-ref">
          <span>Booking reference</span>
          <strong>{confirmation.reference}</strong>
          <em>Awaiting {formatInr(confirmation.advanceAmount)} advance</em>
        </div>
      </header>

      <div className="jt-book-confirm-grid">
        <div className="jt-book-confirm-block">
          <h3>Reservation summary</h3>
          <dl className="jt-book-review-list">
            <div>
              <dt>Journey</dt>
              <dd>{confirmation.journeyTitle}</dd>
            </div>
            <div>
              <dt>Package</dt>
              <dd>{confirmation.packageName}</dd>
            </div>
            <div>
              <dt>{confirmation.departureDate ? 'Departure' : 'Preferred start date'}</dt>
              <dd>{dateValue ? formatLongDate(dateValue) : 'To be confirmed by our team'}</dd>
            </div>
            <div>
              <dt>Travellers</dt>
              <dd>
                {confirmation.travellers} {confirmation.travellers === 1 ? 'traveller' : 'travellers'}
              </dd>
            </div>
            <div>
              <dt>Lead traveller</dt>
              <dd>{confirmation.travellerName}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{confirmation.email}</dd>
            </div>
          </dl>
        </div>

        <div className="jt-book-confirm-block jt-book-confirm-pay">
          <h3>Payment schedule</h3>
          <dl className="jt-book-confirm-totals">
            <div>
              <dt>Trip total</dt>
              <dd>{formatInr(confirmation.totalAmount)}</dd>
            </div>
            <div className="is-advance">
              <dt>Booking amount due now</dt>
              <dd>{formatInr(confirmation.advanceAmount)}</dd>
            </div>
            <div>
              <dt>Balance payable later</dt>
              <dd>{formatInr(confirmation.balanceAmount)}</dd>
            </div>
          </dl>
          <p className="jt-book-confirm-note">
            <MessageCircle size={15} aria-hidden="true" /> Our team will send a secure payment link for{' '}
            {formatInr(confirmation.advanceAmount)} on WhatsApp and at {confirmation.email}. Your booking shows
            &ldquo;Awaiting advance&rdquo; until it is paid.
          </p>
        </div>
      </div>

      <ol className="jt-book-next-steps">
        <li>
          <span aria-hidden="true">1</span>
          <div>
            <strong>Watch for your payment link</strong>
            <small>It arrives on WhatsApp and at {confirmation.email}.</small>
          </div>
        </li>
        <li>
          <span aria-hidden="true">2</span>
          <div>
            <strong>Pay {formatInr(confirmation.advanceAmount)} to confirm</strong>
            <small>UPI, cards or net banking through Razorpay.</small>
          </div>
        </li>
        <li>
          <span aria-hidden="true">3</span>
          <div>
            <strong>Pay the rest before departure</strong>
            <small>Balance of {formatInr(confirmation.balanceAmount)} as per your payment schedule.</small>
          </div>
        </li>
      </ol>

      <div className="jt-book-confirm-actions">
        <Link className="jt-button jt-button-gold" href={`/booking?ref=${encodeURIComponent(confirmation.reference)}`}>
          Find my booking <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <a className="jt-book-btn-ghost" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" /> WhatsApp our team
        </a>
        <button type="button" className="jt-book-link" onClick={onReset}>
          Book another journey
        </button>
        <Link className="jt-book-link" href="/departures">
          Back to fixed departures
        </Link>
      </div>
    </section>
  )
}
