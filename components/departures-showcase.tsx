'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, Clock3, MapPin, UsersRound } from 'lucide-react'
import {
  bookingHref,
  type BookableJourney,
  type DepartureJourneyGroup,
} from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr } from '@/lib/booking-format'

const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

function parseDate(value: string) {
  return new Date(`${value}T12:00:00+05:30`)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(parseDate(value))
}

function formatDateShort(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(parseDate(value))
}

function seatsNote(seats: number | null) {
  if (seats === null) return null
  if (seats === 0) return 'Sold out'
  if (seats <= 5) return `${seats} ${seats === 1 ? 'seat' : 'seats'} left`
  return `${seats} seats`
}

export function DeparturesShowcase({
  groups,
  flexibleJourneys,
  totalDates,
}: {
  groups: DepartureJourneyGroup[]
  flexibleJourneys: BookableJourney[]
  totalDates: number
}) {
  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      groups.map((group) => [
        group.key,
        (group.dates.find((date) => !date.soldOut) ?? group.dates[0])?.slug ?? '',
      ]),
    ),
  )

  const openDateTotal = useMemo(
    () => groups.reduce((count, group) => count + group.dates.filter((date) => !date.soldOut).length, 0),
    [groups],
  )

  return (
    <>
      <section className="jt-dep-section" id="fixed-departures" aria-labelledby="fixed-departures-title">
        <div className="wrap">
          <div className="jt-section-heading jt-dep-heading">
            <div>
              <span className="jt-eyebrow">CONFIRMED GROUP TRAVEL</span>
              <h2 id="fixed-departures-title">
                Pick a journey. <em>Pick your date.</em>
              </h2>
            </div>
            <p>
              {totalDates} confirmed {totalDates === 1 ? 'date' : 'dates'} across {groups.length}{' '}
              {groups.length === 1 ? 'journey' : 'journeys'}. Every open date can be reserved online with a flat{' '}
              {ADVANCE_LABEL} booking amount.
            </p>
          </div>

          {groups.length > 0 ? (
            <div className="jt-dep-grid">
              {groups.map((group, index) => {
                const selectedSlug = selectedByGroup[group.key]
                const chosen = group.dates.find((date) => date.slug === selectedSlug) ?? group.dates[0]
                const soldOut = chosen.soldOut
                const seats = seatsNote(chosen.seatsAvailable)
                const enquireHref = `/contact?holidayType=Fixed%20Departure&destination=${encodeURIComponent(group.destination)}&month=${encodeURIComponent(`${formatDate(chosen.date)} — ${group.title}`)}`
                const tag = group.region || 'Fixed departure'

                return (
                  <article className="jt-curated-card jt-dep-card" key={group.key}>
                    <Image
                      src={group.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1020px) 50vw, 420px"
                      className="jt-curated-image"
                      priority={index < 3}
                    />
                    <span className="jt-curated-tag">{tag}</span>

                    <div className="jt-curated-copy">
                      <span className="jt-curated-location">
                        <MapPin size={12} aria-hidden="true" /> {group.destination}
                      </span>
                      <h3>
                        {group.tripSlug ? <Link href={`/trips/${group.tripSlug}`}>{group.title}</Link> : group.title}
                      </h3>

                      <div className="jt-dep-facts">
                        <span>
                          <Clock3 size={13} aria-hidden="true" /> {group.duration}
                        </span>
                        {seats ? (
                          <span className={soldOut ? 'jt-dep-seats is-soldout' : chosen.seatsAvailable !== null && chosen.seatsAvailable <= 5 ? 'jt-dep-seats is-limited' : 'jt-dep-seats'}>
                            <UsersRound size={13} aria-hidden="true" /> {seats}
                          </span>
                        ) : null}
                      </div>

                      {group.dates.length > 1 ? (
                        <label className="jt-dep-date">
                          <CalendarDays size={15} aria-hidden="true" />
                          <span className="sr-only">Choose a departure date for {group.title}</span>
                          <select
                            value={chosen.slug}
                            onChange={(event) => {
                              const slug = event.currentTarget.value
                              setSelectedByGroup((current) => ({ ...current, [group.key]: slug }))
                            }}
                          >
                            {group.dates.map((date) => (
                              <option key={date.slug} value={date.slug} disabled={date.soldOut}>
                                {formatDateShort(date.date)}
                                {date.soldOut ? ' · Sold out' : ''}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : (
                        <p className="jt-dep-single-date">
                          <CalendarDays size={14} aria-hidden="true" /> {formatDate(chosen.date)}
                        </p>
                      )}

                      <div className="jt-curated-meta">
                        <span>
                          {group.dates.length > 1
                            ? `${group.dates.length} confirmed dates`
                            : 'Confirmed date'}
                        </span>
                        <span>{formatInr(chosen.price)} / person</span>
                      </div>

                      <div className="jt-dep-card-actions">
                        {soldOut ? (
                          <Link className="jt-dep-book jt-dep-book--waitlist" href={enquireHref}>
                            Join the waitlist <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                        ) : (
                          <Link className="jt-dep-book" href={bookingHref({ departureSlug: chosen.slug })}>
                            Book now · {ADVANCE_LABEL} <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                        )}
                        {group.tripSlug ? (
                          <Link className="jt-dep-view" href={`/trips/${group.tripSlug}`}>
                            View itinerary
                          </Link>
                        ) : null}
                      </div>
                      <p className="jt-dep-advance">
                        {soldOut ? 'Fully booked — we can help with another date.' : `Reserve with ${ADVANCE_LABEL} · balance payable later`}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="jt-dep-empty">
              <p>New group dates are being finalised. Tell us where you would like to go and we&apos;ll plan around you.</p>
              <Link className="jt-button jt-button-navy" href="/contact?holidayType=Fixed%20Departure">
                Plan a group departure <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {flexibleJourneys.length > 0 ? (
        <section className="jt-dep-section jt-dep-section--tint" id="priced-journeys" aria-labelledby="priced-journeys-title">
          <div className="wrap">
            <div className="jt-section-heading jt-dep-heading">
              <div>
                <span className="jt-eyebrow">FLEXIBLE-DATE ESCAPES</span>
                <h2 id="priced-journeys-title">
                  Choose your dates. <em>We hold your seat.</em>
                </h2>
              </div>
              <p>
                Priced itineraries you can reserve today without waiting for a group date. Book with {ADVANCE_LABEL} and
                our team confirms your preferred start date.
              </p>
            </div>

            <div className="jt-dep-grid">
              {flexibleJourneys.map((journey, index) => {
                const startingPackage = journey.packages.find((item) => item.isStarting) ?? journey.packages[0]
                const bookHref = bookingHref({
                  tripSlug: journey.tripSlug,
                  packageId: startingPackage?.id,
                })
                const style = journey.category.split('·')[0]?.trim() || journey.region || 'Journey'

                return (
                  <article className="jt-curated-card jt-dep-card" key={journey.key}>
                    <Image
                      src={journey.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1020px) 50vw, 420px"
                      className="jt-curated-image"
                      priority={index < 3}
                    />
                    <span className="jt-curated-tag">{journey.region || 'Flexible dates'}</span>

                    <div className="jt-curated-copy">
                      <span className="jt-curated-location">
                        <MapPin size={12} aria-hidden="true" /> {journey.destination}
                      </span>
                      <h3>
                        {journey.tripSlug ? <Link href={`/trips/${journey.tripSlug}`}>{journey.title}</Link> : journey.title}
                      </h3>
                      <p className="jt-curated-card-description">{journey.description}</p>

                      <div className="jt-dep-facts">
                        <span>
                          <Clock3 size={13} aria-hidden="true" /> {journey.duration}
                        </span>
                        <span>{journey.packages.length > 1 ? `${journey.packages.length} packages` : style}</span>
                      </div>

                      <div className="jt-curated-meta">
                        <span>Flexible dates</span>
                        <span>
                          {journey.packages.length > 1 ? 'From ' : ''}
                          {formatInr(journey.priceFrom)} / person
                        </span>
                      </div>

                      <div className="jt-dep-card-actions">
                        <Link className="jt-dep-book" href={bookHref}>
                          Book now · {ADVANCE_LABEL} <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                        {journey.tripSlug ? (
                          <Link className="jt-dep-view" href={`/trips/${journey.tripSlug}`}>
                            View itinerary
                          </Link>
                        ) : null}
                      </div>
                      <p className="jt-dep-advance">
                        Reserve with {ADVANCE_LABEL} · balance payable later
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>

            {openDateTotal > 0 ? (
              <p className="jt-dep-footnote">
                Looking for a ready-made group date? {openDateTotal} fixed departures are open for booking above.
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  )
}
