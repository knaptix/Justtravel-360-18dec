'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, UsersRound } from 'lucide-react'
import type { getUpcomingDepartures } from '@/lib/cms'

type Departure = Awaited<ReturnType<typeof getUpcomingDepartures>>[number]
type BudgetFilter = 'all' | 'under-50000' | '50000-100000' | '100000-200000' | 'over-200000'

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function matchesBudget(price: number, budget: BudgetFilter) {
  if (budget === 'under-50000') return price < 50000
  if (budget === '50000-100000') return price >= 50000 && price <= 100000
  if (budget === '100000-200000') return price > 100000 && price <= 200000
  if (budget === 'over-200000') return price > 200000
  return true
}

export function FixedDepartures({ departures }: { departures: Departure[] }) {
  const [month, setMonth] = useState('all')
  const [destination, setDestination] = useState('all')
  const [budget, setBudget] = useState<BudgetFilter>('all')
  const [groupDestination, setGroupDestination] = useState('')
  const [groupMonth, setGroupMonth] = useState('Flexible dates')

  const groupEnquiryHref = `/contact?holidayType=Fixed%20Departure&destination=${encodeURIComponent(groupDestination || 'Open to ideas')}&month=${encodeURIComponent(groupMonth)}`
  const months = useMemo(() => [...new Set(departures.map(({ data }) => data.departureDate.slice(0, 7)))].sort(), [departures])
  const destinations = useMemo(() => [...new Set(departures.map(({ data }) => data.destination))].sort(), [departures])
  const filtered = useMemo(() => departures.filter(({ data }) =>
    (month === 'all' || data.departureDate.startsWith(month)) &&
    (destination === 'all' || data.destination === destination) &&
    matchesBudget(data.pricePerPerson, budget),
  ), [budget, departures, destination, month])

  return <section className="jt-fixed-departures" aria-labelledby="jt-fixed-departures-title">
    <div className="wrap">
      <div className="jt-section-heading jt-fixed-heading">
        <div><span className="jt-eyebrow">CONFIRMED GROUP TRAVEL</span><h2 id="jt-fixed-departures-title">Your next group<br/>adventure awaits.</h2></div>
      </div>

      {departures.length > 0 ? <>
        <div className="jt-departure-filters">
          <label><span>Month</span><select value={month} onChange={(event) => setMonth(event.currentTarget.value)}><option value="all">Any month</option>{months.map((value) => <option key={value} value={value}>{new Date(`${value}-01T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</option>)}</select></label>
          <label><span>Destination</span><select value={destination} onChange={(event) => setDestination(event.currentTarget.value)}><option value="all">All destinations</option>{destinations.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label><span>Budget per person</span><select value={budget} onChange={(event) => setBudget(event.currentTarget.value as BudgetFilter)}><option value="all">Any budget</option><option value="under-50000">Under ₹50,000</option><option value="50000-100000">₹50,000–₹1,00,000</option><option value="100000-200000">₹1,00,000–₹2,00,000</option><option value="over-200000">Above ₹2,00,000</option></select></label>
        </div>
        {filtered.length ? <div className="jt-departure-grid">{filtered.map(({ slug, data }) => <article className="jt-departure-card" key={slug}>
          <div className="jt-departure-image"><Image src={data.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw"/><span>{data.destination}</span></div>
          <div className="jt-departure-card-body"><h3>{data.title}</h3><p className="jt-departure-meta"><span><CalendarDays size={15}/>{formatDate(data.departureDate)}</span><span>{data.duration}</span></p><div className="jt-departure-card-bottom"><p><small>From / person</small><strong>{formatPrice(data.pricePerPerson)}</strong></p>{typeof data.seatsAvailable === 'number' && <span className={data.seatsAvailable <= 5 ? 'jt-seats jt-seats-limited' : 'jt-seats'}><UsersRound size={14}/>{data.seatsAvailable === 0 ? 'Full' : `${data.seatsAvailable} places`}</span>}</div><div className="jt-departure-card-actions">{data.tripSlug && <Link href={`/trips/${data.tripSlug}`}>View itinerary <ArrowRight size={15}/></Link>}<Link className="jt-departure-enquire" href={`/contact?destination=${encodeURIComponent(data.destination)}`}>Enquire now</Link></div></div>
        </article>)}</div> : <div className="jt-departure-no-results" role="status"><p>No confirmed departures match those filters.</p><button type="button" onClick={() => { setMonth('all'); setDestination('all'); setBudget('all') }}>Clear filters</button></div>}
      </> : <div className="jt-departure-empty">
        <div className="jt-departure-empty-visual"><Image src="/home-hero-group.png" alt="" fill sizes="(max-width: 800px) 100vw, 50vw"/><div className="jt-departure-empty-visual-copy"><span>TRAVEL TOGETHER</span><strong>Good journeys are better shared.</strong></div></div>
        <div className="jt-departure-empty-content"><span className="jt-eyebrow">NO DATES? NO PROBLEM.</span><h3>Let&apos;s plan your next escape.</h3><p>Choose a destination and travel window. We&apos;ll help you find the right group journey.</p>
          <div className="jt-departure-interest-fields">
            <label><span>Where to?</span><select value={groupDestination} onChange={(event) => setGroupDestination(event.currentTarget.value)}><option value="">Choose a destination</option><option value="Kashmir">Kashmir</option><option value="Kerala">Kerala</option><option value="Rajasthan">Rajasthan</option><option value="Himachal Pradesh">Himachal Pradesh</option><option value="International">International</option><option value="Open to ideas">Open to ideas</option></select></label>
            <label><span>When?</span><select value={groupMonth} onChange={(event) => setGroupMonth(event.currentTarget.value)}><option>Flexible dates</option><option>January – March</option><option>April – June</option><option>July – September</option><option>October – December</option></select></label>
          </div>
          <Link className="jt-button jt-button-navy jt-departure-interest-submit" href={groupEnquiryHref}>Plan my group trip <ArrowRight size={16}/></Link>
        </div>
      </div>}
    </div>
  </section>
}
