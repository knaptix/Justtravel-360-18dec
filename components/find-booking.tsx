'use client'

import { useEffect, useId, useRef, useState, type FormEvent, type RefObject } from 'react'
import {
  ArrowRight,
  Check,
  CircleAlert,
  Clock,
  Loader2,
  MessageCircle,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
} from 'lucide-react'
import { BookingDossier } from '@/components/booking-dossier'
import {
  BOOKING_EMAIL_PATTERN,
  formatReferenceCodeInput,
  normalizeBookingReference,
  teamWhatsAppUrl,
  type PublicBooking,
} from '@/lib/booking-format'

type LookupStatus = 'idle' | 'loading' | 'found' | 'not_found' | 'rate_limited' | 'error'
type FieldErrors = { code?: string; email?: string }

export function FindBooking({ initialReference = '' }: { initialReference?: string }) {
  const uid = useId()
  const [code, setCode] = useState(() => formatReferenceCodeInput(initialReference))
  const [email, setEmail] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<LookupStatus>('idle')
  const [booking, setBooking] = useState<PublicBooking | null>(null)
  const [searchedReference, setSearchedReference] = useState('')
  const [retryAt, setRetryAt] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)

  const formRef = useRef<HTMLFormElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const outcomeHeadingRef = useRef<HTMLHeadingElement>(null)

  const loading = status === 'loading'
  const coolingDown = status === 'rate_limited' && secondsLeft > 0
  const busy = loading || coolingDown

  useEffect(() => {
    if (status === 'found' || status === 'not_found') outcomeHeadingRef.current?.focus()
  }, [status])

  useEffect(() => {
    if (status !== 'rate_limited') return
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [status, retryAt])

  const liveMessage =
    status === 'loading'
      ? `Looking up booking ${normalizeBookingReference(code) || 'reference'}…`
      : status === 'found' && booking
        ? `Booking ${booking.reference} found.`
        : status === 'not_found'
          ? 'We could not find a booking with those details.'
          : status === 'rate_limited'
            ? 'Too many attempts. Please wait before trying again.'
            : status === 'error'
              ? 'Something went wrong while looking up your booking.'
              : ''

  function handleCodeChange(value: string) {
    setCode(formatReferenceCodeInput(value))
    if (fieldErrors.code) setFieldErrors((previous) => ({ ...previous, code: undefined }))
  }

  function handleEmailChange(value: string) {
    setEmail(value)
    if (fieldErrors.email) setFieldErrors((previous) => ({ ...previous, email: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

    const reference = normalizeBookingReference(code)
    const cleanEmail = email.trim().toLowerCase()
    const nextErrors: FieldErrors = {}

    if (!reference) {
      nextErrors.code =
        code.length === 0
          ? 'Enter the six characters from your booking reference.'
          : 'That code looks incomplete. Check for six characters, like 4KX9Q2.'
    }
    if (!cleanEmail) nextErrors.email = 'Enter the email address you booked with.'
    else if (!BOOKING_EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = 'That email does not look right. Try the format you@example.com.'
    }

    setFieldErrors(nextErrors)
    if (nextErrors.code) {
      codeRef.current?.focus()
      return
    }
    if (nextErrors.email) {
      emailRef.current?.focus()
      return
    }

    setStatus('loading')
    setBooking(null)

    try {
      const response = await fetch('/api/bookings/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference, email: cleanEmail }),
      })
      const payload = (await response.json().catch(() => null)) as
        | { booking?: PublicBooking; retryAfterSeconds?: number }
        | null

      if (response.ok && payload?.booking) {
        setBooking(payload.booking)
        setSearchedReference(payload.booking.reference)
        setStatus('found')
        window.history.replaceState(null, '', `/booking?ref=${encodeURIComponent(payload.booking.reference)}`)
        return
      }
      if (response.status === 404) {
        setSearchedReference(reference)
        setStatus('not_found')
        return
      }
      if (response.status === 429) {
        setRetryAt(Date.now() + (payload?.retryAfterSeconds ?? 60) * 1000)
        setStatus('rate_limited')
        return
      }
      setStatus('error')
    } catch {
      setStatus('error')
    }
  }

  function handleTryAgain() {
    codeRef.current?.focus()
    codeRef.current?.select()
  }

  function handleReset() {
    setStatus('idle')
    setBooking(null)
    setSearchedReference('')
    setFieldErrors({})
    setCode('')
    window.history.replaceState(null, '', '/booking')
    codeRef.current?.focus()
  }

  return (
    <div className="bk-lookup">
      <section className="bk-search" aria-labelledby={`${uid}-search-title`}>
        <header className="bk-search-head">
          <span className="eyebrow">Booking lookup</span>
          <h2 id={`${uid}-search-title`}>Find your booking</h2>
          <p>
            Enter your booking reference and the email you booked with. We&apos;ll show your trip details, payment
            status and what&apos;s next.
          </p>
        </header>

        <form ref={formRef} className="bk-form" onSubmit={handleSubmit} noValidate aria-busy={loading}>
          <div className="bk-field" data-invalid={Boolean(fieldErrors.code)}>
            <label className="bk-label" htmlFor={`${uid}-code`}>
              Booking reference
            </label>
            <div className="bk-ref-field">
              <span className="bk-ref-prefix" aria-hidden="true">
                JT-
              </span>
              <input
                ref={codeRef}
                id={`${uid}-code`}
                name="reference"
                className="bk-ref-input"
                value={code}
                onChange={(event) => handleCodeChange(event.target.value)}
                placeholder="4KX9Q2"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                maxLength={8}
                required
                aria-invalid={Boolean(fieldErrors.code)}
                aria-describedby={fieldErrors.code ? `${uid}-code-hint ${uid}-code-error` : `${uid}-code-hint`}
              />
            </div>
            <p id={`${uid}-code-hint`} className="bk-hint">
              The six characters after <span className="bk-mono">JT-</span> in your confirmation email or WhatsApp
              message.
            </p>
            {fieldErrors.code ? (
              <p id={`${uid}-code-error`} className="bk-field-error" role="alert">
                <CircleAlert size={14} aria-hidden="true" /> {fieldErrors.code}
              </p>
            ) : null}
          </div>

          <div className="bk-field" data-invalid={Boolean(fieldErrors.email)}>
            <label className="bk-label" htmlFor={`${uid}-email`}>
              Email used for the booking
            </label>
            <input
              ref={emailRef}
              id={`${uid}-email`}
              name="email"
              type="email"
              className="bk-input"
              value={email}
              onChange={(event) => handleEmailChange(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={254}
              required
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? `${uid}-email-error` : undefined}
            />
            {fieldErrors.email ? (
              <p id={`${uid}-email-error`} className="bk-field-error" role="alert">
                <CircleAlert size={14} aria-hidden="true" /> {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <button className="bk-submit" type="submit" disabled={busy}>
            {loading ? (
              <Loader2 className="bk-spin" size={18} aria-hidden="true" />
            ) : coolingDown ? (
              <Clock size={18} aria-hidden="true" />
            ) : (
              <Search size={18} aria-hidden="true" />
            )}
            <span>
              {loading ? 'Looking up your booking…' : coolingDown ? `Try again in ${secondsLeft}s` : 'Find my booking'}
            </span>
            {!loading && !coolingDown ? <ArrowRight size={18} aria-hidden="true" /> : null}
          </button>

          <p className="bk-form-note">
            <ShieldCheck size={15} aria-hidden="true" /> Both fields are required, so only you can open your booking.
          </p>
        </form>

        <p className="sr-only" role="status" aria-live="polite">
          {liveMessage}
        </p>
      </section>

      {status === 'loading' ? <LookupSkeleton /> : null}

      {status === 'found' && booking ? (
        <BookingDossier booking={booking} headingRef={outcomeHeadingRef} onReset={handleReset} />
      ) : null}

      {status === 'not_found' ? (
        <NotFoundNotice reference={searchedReference} headingRef={outcomeHeadingRef} onTryAgain={handleTryAgain} />
      ) : null}

      {status === 'rate_limited' ? <RateLimitNotice secondsLeft={secondsLeft} /> : null}

      {status === 'error' ? (
        <ErrorNotice onRetry={() => formRef.current?.requestSubmit()} reference={searchedReference} />
      ) : null}
    </div>
  )
}

function LookupSkeleton() {
  return (
    <div className="bk-dossier bk-dossier--skeleton" aria-hidden="true">
      <div className="bk-ticket-head">
        <span className="bk-skel-line bk-skel-line--onDark bk-skel-line--lg" />
        <span className="bk-skel-pill" />
      </div>
      <div className="bk-ticket-body">
        <span className="bk-skel-block" />
        <div className="bk-skel-stack">
          <span className="bk-skel-line bk-skel-line--lg" />
          <span className="bk-skel-line bk-skel-line--md" />
          <span className="bk-skel-line bk-skel-line--sm" />
        </div>
      </div>
    </div>
  )
}

function NotFoundNotice({
  reference,
  headingRef,
  onTryAgain,
}: {
  reference: string
  headingRef: RefObject<HTMLHeadingElement | null>
  onTryAgain: () => void
}) {
  const uid = useId()
  const whatsappUrl = teamWhatsAppUrl(
    `Hello JustTravel360, I can't find my booking ${reference} on your website. Could you help me locate it?`,
  )

  return (
    <section className="bk-notice" aria-labelledby={`${uid}-title`}>
      <span className="bk-notice-icon" aria-hidden="true">
        <SearchX size={22} />
      </span>
      <h3 className="bk-notice-title" id={`${uid}-title`} tabIndex={-1} ref={headingRef}>
        We couldn&apos;t find that booking
      </h3>
      <p className="bk-notice-text">
        Nothing matches reference <span className="bk-mono bk-notice-ref">{reference}</span> with the email you
        entered. A small typo in either field is usually the reason.
      </p>
      <ul className="bk-notice-list">
        <li>
          <Check size={15} aria-hidden="true" />
          <span>
            Check the six characters after <span className="bk-mono">JT-</span> in your confirmation email or WhatsApp
            message.
          </span>
        </li>
        <li>
          <Check size={15} aria-hidden="true" />
          <span>Use the email address on the booking, usually the lead traveller&apos;s.</span>
        </li>
        <li>
          <Check size={15} aria-hidden="true" />
          <span>Booked through a different email? Our team can track it down for you.</span>
        </li>
      </ul>
      <div className="bk-notice-actions">
        <button type="button" className="bk-btn bk-btn--primary" onClick={onTryAgain}>
          <RotateCcw size={16} aria-hidden="true" /> Try again
        </button>
        <a className="bk-btn bk-btn--quiet" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" /> Ask our team on WhatsApp
        </a>
      </div>
    </section>
  )
}

function RateLimitNotice({ secondsLeft }: { secondsLeft: number }) {
  const uid = useId()
  return (
    <section className="bk-notice" aria-labelledby={`${uid}-title`}>
      <span className="bk-notice-icon bk-notice-icon--wait" aria-hidden="true">
        <Clock size={22} />
      </span>
      <h3 className="bk-notice-title" id={`${uid}-title`}>
        One quick pause
      </h3>
      <p className="bk-notice-text">
        We&apos;ve had a lot of lookup attempts from your connection. To keep booking details private, please wait{' '}
        {secondsLeft > 0 ? `${secondsLeft} seconds` : 'a moment'} and try again.
      </p>
    </section>
  )
}

function ErrorNotice({ onRetry, reference }: { onRetry: () => void; reference: string }) {
  const uid = useId()
  const whatsappUrl = teamWhatsAppUrl(
    reference
      ? `Hello JustTravel360, I need help finding my booking ${reference}.`
      : 'Hello JustTravel360, I need help finding my booking.',
  )
  return (
    <section className="bk-notice" aria-labelledby={`${uid}-title`}>
      <span className="bk-notice-icon bk-notice-icon--stop" aria-hidden="true">
        <CircleAlert size={22} />
      </span>
      <h3 className="bk-notice-title" id={`${uid}-title`}>
        We couldn&apos;t reach the booking desk
      </h3>
      <p className="bk-notice-text">
        Your booking is safe. This one is on our side. Please try again in a moment, or message our team and
        we&apos;ll look it up for you.
      </p>
      <div className="bk-notice-actions">
        <button type="button" className="bk-btn bk-btn--primary" onClick={onRetry}>
          <RotateCcw size={16} aria-hidden="true" /> Try again
        </button>
        <a className="bk-btn bk-btn--quiet" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" /> Message our team
        </a>
      </div>
    </section>
  )
}
