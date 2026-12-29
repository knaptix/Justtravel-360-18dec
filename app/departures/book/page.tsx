import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, ShieldCheck, WalletCards } from 'lucide-react'
import { BookingFlow } from '@/components/booking-flow'
import { Footer, Header } from '@/components/site-shell'
import {
  buildBookableCatalog,
  departureJourneyKey,
  resolveBookingSelection,
  tripJourneyKey,
} from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr } from '@/lib/booking-format'
import { getTrips, getUpcomingDepartures } from '@/lib/cms'
import '../../homepage.css'
import '../departures.css'

const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

export const metadata: Metadata = {
  title: 'Reserve Your Journey | JustTravel360',
  description: `Reserve any priced holiday with a flat ${ADVANCE_LABEL} booking amount and pay the balance later.`,
  alternates: { canonical: 'https://www.justtravel360.in/departures/book' },
  robots: { index: false, follow: true },
}

function readParam(value: string | string[] | undefined) {
  return typeof value === 'string' ? value.slice(0, 160).trim() : ''
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [query, trips, departures] = await Promise.all([searchParams, getTrips(), getUpcomingDepartures()])
  const catalog = buildBookableCatalog(trips, departures)

  const departureParam = readParam(query.departure)
  const tripParam = readParam(query.trip)
  const journeyParam = readParam(query.journey)
  const packageParam = readParam(query.package)

  let initialJourneyKey = ''
  if (departureParam) initialJourneyKey = departureJourneyKey(departureParam)
  else if (journeyParam) initialJourneyKey = journeyParam
  else if (tripParam) initialJourneyKey = tripJourneyKey(tripParam)

  if (!catalog.some((journey) => journey.key === initialJourneyKey)) {
    const matchedDeparture = departureParam
      ? catalog.find((journey) => journey.departureSlug === departureParam)
      : undefined
    initialJourneyKey = matchedDeparture?.key ?? catalog[0]?.key ?? ''
  }

  const selection = resolveBookingSelection(catalog, { journeyKey: initialJourneyKey, packageId: packageParam })

  return (
    <>
      <Header />
      <main className="jt-book-page">
        <section className="jt-book-hero">
          <div className="wrap jt-book-hero-inner">
            <Link className="jt-book-back-link" href="/departures">
              <ArrowLeft size={15} aria-hidden="true" /> Fixed departures
            </Link>
            <span className="jt-eyebrow">RESERVE YOUR JOURNEY</span>
            <h1>
              <span>Book now.</span> <em>Pay just {ADVANCE_LABEL}.</em>
            </h1>
            <p>
              Hold your seat on any priced journey with a fixed {ADVANCE_LABEL} booking amount. The balance is payable
              later, before departure — simple, transparent and confirmed by a real person.
            </p>
            <ul className="jt-book-hero-facts">
              <li>
                <WalletCards size={16} aria-hidden="true" /> {ADVANCE_LABEL} reserves your seat
              </li>
              <li>
                <ShieldCheck size={16} aria-hidden="true" /> Balance payable later
              </li>
              <li>
                <CalendarDays size={16} aria-hidden="true" /> Payment link sent on WhatsApp &amp; email
              </li>
            </ul>
          </div>
        </section>

        <BookingFlow
          catalog={catalog}
          initialJourneyKey={initialJourneyKey}
          initialPackageId={selection?.pkg.id ?? ''}
        />
      </main>
      <Footer />
    </>
  )
}
