'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, Check, ShieldCheck } from 'lucide-react'
import { bookingHref } from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr } from '@/lib/booking-format'

export type JapanDepartureOption = {
  slug: string
  date: string
  price: number
  seatsAvailable: number | null
}

const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

function parseDate(date: string) {
  return new Date(`${date}T12:00:00`)
}

function formatLongDate(date: string) {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(parseDate(date))
}

function formatMonth(month: string) {
  return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date(`${month}-01T12:00:00`))
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(parseDate(date))
}

function weekday(date: string) {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(parseDate(date))
}

function groupByMonth(departures: JapanDepartureOption[]) {
  const months = new Map<string, JapanDepartureOption[]>()
  for (const departure of departures) {
    const month = departure.date.slice(0, 7)
    const list = months.get(month)
    if (list) list.push(departure)
    else months.set(month, [departure])
  }
  return [...months.entries()].map(([month, items]) => ({ month, items }))
}

function seatsCopy(departure: JapanDepartureOption) {
  if (departure.seatsAvailable === 0) return 'Sold out'
  if (departure.seatsAvailable === null) return 'Seats on request'
  return `${departure.seatsAvailable} ${departure.seatsAvailable === 1 ? 'seat' : 'seats'} left`
}

export function JapanDeparturePicker({ departures }: { departures: JapanDepartureOption[] }) {
  const sorted = useMemo(() => [...departures].sort((first, second) => first.date.localeCompare(second.date)), [departures])
  const months = useMemo(() => groupByMonth(sorted), [sorted])
  const openDepartures = sorted.filter((departure) => departure.seatsAvailable !== 0)
  const firstOpen = openDepartures[0] ?? sorted[0]
  const [selectedSlug, setSelectedSlug] = useState(firstOpen?.slug ?? '')
  const selected = sorted.find((departure) => departure.slug === selectedSlug) ?? firstOpen

  if (!selected) return null

  const soldOut = selected.seatsAvailable === 0
  const soldOutCount = sorted.length - openDepartures.length

  return <section id="departures" className="jj-departures" aria-labelledby="jj-departures-title">
    <div className="wrap">
      <div className="jj-section-head">
        <div>
          <span className="eyebrow">CHOOSE YOUR DEPARTURE</span>
          <h2 id="jj-departures-title">Cherry-blossom dates <em>for 2027.</em></h2>
        </div>
        <p>All departures are ex-Mumbai on Air India. Pick a date to see live seat availability, then reserve online in a few minutes.</p>
      </div>
      <div className="jj-departures-layout">
        <div className="jj-date-panel">
          <div className="jj-date-panel-top">
            <span><CalendarDays size={16} aria-hidden="true"/> {sorted.length} departures · March–April 2027</span>
            <span>{openDepartures.length} open · {soldOutCount} sold out</span>
          </div>
          {months.map(({ month, items }) => <div className="jj-month" key={month}>
            <div className="jj-month-head"><h3>{formatMonth(month)}</h3><span>{items.length} {items.length === 1 ? 'date' : 'dates'}</span></div>
            <div className="jj-date-grid">
              {items.map((departure) => {
                const isSoldOut = departure.seatsAvailable === 0
                const isSelected = departure.slug === selected.slug
                const lowSeats = typeof departure.seatsAvailable === 'number' && departure.seatsAvailable > 0 && departure.seatsAvailable <= 2
                return <button
                  key={departure.slug}
                  type="button"
                  className={`jj-date-button${isSelected ? ' is-selected' : ''}${isSoldOut ? ' is-soldout' : ''}`}
                  aria-pressed={isSelected}
                  disabled={isSoldOut}
                  onClick={() => setSelectedSlug(departure.slug)}
                >
                  <span className="jj-date-weekday">{weekday(departure.date)}</span>
                  <strong>{formatDay(departure.date)}</strong>
                  <span className={`jj-date-seats${isSoldOut ? ' is-soldout' : lowSeats ? ' is-low' : ''}`}>{seatsCopy(departure)}</span>
                </button>
              })}
            </div>
          </div>)}
          <p className="jj-date-note">Seats are subject to availability and can change without notice. Sold-out dates are disabled; message our team to join the waitlist for another departure.</p>
        </div>
        <aside className="jj-book-card" aria-live="polite">
          <span className="eyebrow">YOUR JAPAN JOURNEY</span>
          <h3>Reserve your seat</h3>
          <div className="jj-book-selected">
            <span>Selected departure</span>
            <strong>{formatLongDate(selected.date)}</strong>
            <small className={soldOut ? 'is-soldout' : ''}>{seatsCopy(selected)} · 8 Days / 7 Nights · Ex-Mumbai</small>
          </div>
          <div className="jj-book-price">
            <small>From / person</small>
            <strong>{formatInr(selected.price)}</strong>
            <span>Total for 2 adults: <b>{formatInr(selected.price * 2)}</b> <em>incl. GST</em></span>
          </div>
          {soldOut
            ? <Link href={`/contact?interest=fixed-departures&destination=${encodeURIComponent('Japan')}`} className="jj-cta jj-cta-gold">Ask about the waitlist <ArrowRight size={16} aria-hidden="true"/></Link>
            : <Link href={bookingHref({ departureSlug: selected.slug })} className="jj-cta jj-cta-gold">Reserve this departure · {ADVANCE_LABEL} <ArrowRight size={16} aria-hidden="true"/></Link>}
          <p className="jj-book-note"><ShieldCheck size={16} aria-hidden="true"/> Reserve online with {ADVANCE_LABEL}. Our team confirms your booking, adjusts the reservation amount against your total and shares the balance payment schedule.</p>
          <ul className="jj-book-includes">
            <li><Check size={15} aria-hidden="true"/> Air India flights ex-Mumbai via Delhi</li>
            <li><Check size={15} aria-hidden="true"/> 4N Osaka + 3N Tokyo in 4-star stays</li>
            <li><Check size={15} aria-hidden="true"/> All meals, sightseeing and Shinkansen</li>
          </ul>
          <p className="jj-book-call">Need help choosing a date? <Link href="/contact?interest=fixed-departures&destination=Japan">Talk to our team</Link></p>
        </aside>
      </div>
    </div>
  </section>
}
