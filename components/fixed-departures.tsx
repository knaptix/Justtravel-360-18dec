'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import type { getUpcomingDepartures } from '@/lib/cms'
import { bookingHref } from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr } from '@/lib/booking-format'

type Departure = Awaited<ReturnType<typeof getUpcomingDepartures>>[number]
const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

function formatDate(date: string) {
  const value = new Date(`${date}T12:00:00`)
  const day = value.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const weekday = value.toLocaleDateString('en-IN', { weekday: 'short' })
  return `${weekday}, ${day}`
}

function formatMonth(month: string) {
  return new Date(`${month}-01T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

function seatsLabel(seats?: number) {
  if (typeof seats !== 'number') return null
  if (seats === 0) return 'Sold out'
  if (seats <= 5) return `${seats} ${seats === 1 ? 'place' : 'places'} left`
  return `${seats} places left`
}

function groupByMonth(departures: Departure[]) {
  const months = new Map<string, Departure[]>()
  for (const departure of departures) {
    const month = departure.data.departureDate.slice(0, 7)
    const list = months.get(month)
    if (list) list.push(departure)
    else months.set(month, [departure])
  }
  return [...months.entries()].map(([month, items]) => ({ month, items }))
}

function buildJourneys(departures: Departure[]) {
  const journeys = new Map<string, { key: string; title: string; destination: string; duration: string; image: string; tripSlug?: string; departures: Departure[] }>()
  for (const departure of departures) {
    const { data } = departure
    const key = data.tripSlug ?? `${data.destination}-${data.title}`
    const journey = journeys.get(key)
    if (journey) journey.departures.push(departure)
    else journeys.set(key, { key, title: data.title, destination: data.destination, duration: data.duration, image: data.image, tripSlug: data.tripSlug, departures: [departure] })
  }
  return [...journeys.values()].map((journey) => ({
    ...journey,
    departures: [...journey.departures].sort((first, second) => first.data.departureDate.localeCompare(second.data.departureDate)),
  }))
}

export function FixedDepartures({ departures }: { departures: Departure[] }) {
  const [chosenDates, setChosenDates] = useState<Record<string, string>>({})
  const [groupDestination, setGroupDestination] = useState('')
  const [groupMonth, setGroupMonth] = useState('Flexible dates')

  const journeys = useMemo(() => buildJourneys(departures), [departures])
  const totalDates = departures.length
  const groupEnquiryHref = `/contact?holidayType=Fixed%20Departure&destination=${encodeURIComponent(groupDestination || 'Open to ideas')}&month=${encodeURIComponent(groupMonth)}`

  return <section className="jt-fixed-departures" aria-labelledby="jt-fixed-departures-title">
    <div className="wrap">
      <div className="jt-section-heading jt-fixed-heading">
        <div><span className="jt-eyebrow">CONFIRMED GROUP TRAVEL</span><h2 id="jt-fixed-departures-title">Fixed Departures</h2></div>
        {totalDates > 0 && <p>{totalDates} confirmed {totalDates === 1 ? 'date' : 'dates'}. Pick your journey, then choose a date inside the card.</p>}
      </div>

      {departures.length > 0 ? <div className="jt-fixed-list">
        {journeys.map((journey) => {
          const fallback = journey.departures.find(({ data }) => data.seatsAvailable !== 0) ?? journey.departures[0]
          const selected = journey.departures.find(({ data }) => data.departureDate === chosenDates[journey.key]) ?? fallback
          const { data } = selected
          const soldOut = data.seatsAvailable === 0
          const hasOpenDates = journey.departures.some((item) => item.data.seatsAvailable !== 0)
          const seats = seatsLabel(data.seatsAvailable)
          const enquireHref = `/contact?destination=${encodeURIComponent(journey.destination)}&month=${encodeURIComponent(`${formatDate(data.departureDate)} — ${journey.title}`)}`

          return <article className="jt-fixed-card" key={journey.key}>
            <div className="jt-fixed-media">
              <Image src={journey.image} alt="" fill sizes="(max-width: 860px) 100vw, 40vw" />
              <span className="jt-fixed-place"><MapPin size={13} aria-hidden="true" />{journey.destination}</span>
            </div>
            <div className="jt-fixed-body">
              <div className="jt-fixed-intro">
                <span className="jt-fixed-duration">{journey.duration}</span>
                <h3>{journey.tripSlug ? <Link href={`/trips/${journey.tripSlug}`}>{journey.title}</Link> : journey.title}</h3>
              </div>

              <label className="jt-fixed-picker">
                <span className="jt-fixed-picker-label"><CalendarDays size={15} aria-hidden="true" /> Choose your departure date</span>
                <select value={data.departureDate} onChange={(event) => {
                  const departureDate = event.currentTarget.value
                  setChosenDates((current) => ({ ...current, [journey.key]: departureDate }))
                }}>
                  {groupByMonth(journey.departures).map(({ month, items }) => <optgroup label={formatMonth(month)} key={month}>
                    {items.map((item) => {
                      const itemSeats = seatsLabel(item.data.seatsAvailable)
                      return <option key={item.slug} value={item.data.departureDate} disabled={item.data.seatsAvailable === 0 && hasOpenDates}>
                        {formatDate(item.data.departureDate)}{itemSeats ? ` · ${itemSeats}` : ''}
                      </option>
                    })}
                  </optgroup>)}
                </select>
              </label>

              <div className="jt-fixed-summary">
                <p className="jt-fixed-price"><small>From / person</small><strong>{formatPrice(data.pricePerPerson)}</strong></p>
                {seats && <span className={soldOut ? 'jt-fixed-seats jt-fixed-seats-soldout' : data.seatsAvailable !== undefined && data.seatsAvailable <= 5 ? 'jt-fixed-seats jt-fixed-seats-limited' : 'jt-fixed-seats'}>{seats}</span>}
              </div>

              <div className="jt-fixed-actions">
                {soldOut
                  ? <Link className="jt-fixed-enquire" href={enquireHref}>Ask about waitlist <ArrowRight size={15} aria-hidden="true" /></Link>
                  : <Link className="jt-fixed-enquire jt-fixed-book" href={bookingHref({ departureSlug: selected.slug })}>Book now · {ADVANCE_LABEL} <ArrowRight size={15} aria-hidden="true" /></Link>}
                {journey.tripSlug && <Link className="jt-fixed-itinerary" href={`/trips/${journey.tripSlug}`}>View itinerary <ArrowRight size={15} aria-hidden="true" /></Link>}
              </div>
              <p className="jt-fixed-advance">{soldOut ? 'Fully booked for this date — ask us about the next one.' : `Reserve with ${ADVANCE_LABEL} · balance payable later`}</p>
            </div>
          </article>
        })}
      </div> : <div className="jt-departure-empty">
        <div className="jt-departure-empty-visual"><Image src="/home-hero-group.png" alt="" fill sizes="(max-width: 800px) 100vw, 50vw" /><div className="jt-departure-empty-visual-copy"><span>TRAVEL TOGETHER</span><strong>Good journeys are better shared.</strong></div></div>
        <div className="jt-departure-empty-content"><span className="jt-eyebrow">NO DATES? NO PROBLEM.</span><h3>Let&apos;s plan your next escape.</h3><p>Choose a destination and travel window. We&apos;ll help you find the right group journey.</p>
          <div className="jt-departure-interest-fields">
            <label><span>Where to?</span><select value={groupDestination} onChange={(event) => setGroupDestination(event.currentTarget.value)}><option value="">Choose a destination</option><option value="Kashmir">Kashmir</option><option value="Kerala">Kerala</option><option value="Rajasthan">Rajasthan</option><option value="Himachal Pradesh">Himachal Pradesh</option><option value="International">International</option><option value="Open to ideas">Open to ideas</option></select></label>
            <label><span>When?</span><select value={groupMonth} onChange={(event) => setGroupMonth(event.currentTarget.value)}><option>Flexible dates</option><option>January – March</option><option>April – June</option><option>July – September</option><option>October – December</option></select></label>
          </div>
          <Link className="jt-button jt-button-navy jt-departure-interest-submit" href={groupEnquiryHref}>Plan my group trip <ArrowRight size={16} /></Link>
        </div>
      </div>}
    </div>
  </section>
}
