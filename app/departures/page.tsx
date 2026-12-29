import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays, MessageCircle, ShieldCheck, UsersRound, WalletCards } from 'lucide-react'
import { DeparturesShowcase } from '@/components/departures-showcase'
import { Footer, Header } from '@/components/site-shell'
import { buildBookableCatalog, buildDepartureJourneyGroups } from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr, teamWhatsAppUrl } from '@/lib/booking-format'
import { getTrips, getUpcomingDepartures } from '@/lib/cms'
import '../homepage.css'
import './departures.css'

const pageUrl = 'https://www.justtravel360.in/departures'
const pageDescription =
  'Book confirmed fixed-departure group tours and priced holiday packages online. Reserve any journey with a flat ₹2,999 booking amount and pay the balance later.'

export const metadata: Metadata = {
  title: 'Fixed Departure Group Tours | JustTravel360',
  description: pageDescription,
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Fixed Departure Group Tours | JustTravel360',
    description: pageDescription,
    url: pageUrl,
    siteName: 'JustTravel360',
    type: 'website',
  },
}

export const revalidate = 300

const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

const faqs: [string, string][] = [
  [
    'What does the ₹2,999 booking amount cover?',
    `It is a fixed advance that reserves your seat on any priced journey. The amount is applied to your trip cost; the remaining balance is payable later as confirmed by our team.`,
  ],
  [
    'When do I pay the balance?',
    'For fixed departures, the balance is due 21 days before departure unless your booking confirmation says otherwise. For flexible-date journeys, our team shares the payment schedule before you travel.',
  ],
  [
    'Which journeys can I book online?',
    `Every itinerary with a listed price — including each confirmed fixed-departure date and priced package — shows a Book Now button. Journeys marked “ask for pricing” are planned with our team first.`,
  ],
  [
    'How do I pay the booking amount?',
    `Online payments through Razorpay are being enabled. When you reserve now, our team sends a secure payment link for ${ADVANCE_LABEL} on WhatsApp and email. Until it is paid, your booking shows as “Awaiting advance”.`,
  ],
  [
    'Can I change travellers or dates after reserving?',
    'Message our team with your booking reference. Changes depend on availability and the rules for your selected journey, and we will always confirm them in writing.',
  ],
  [
    'Is the booking amount refundable?',
    'Refunds and cancellations follow the policy shared with your booking confirmation. Please read it or ask our team before paying the advance.',
  ],
]

export default async function DeparturesPage() {
  const [trips, departures] = await Promise.all([getTrips(), getUpcomingDepartures()])
  const groups = buildDepartureJourneyGroups(departures, trips)
  const catalog = buildBookableCatalog(trips, departures)
  const fixedTripSlugs = new Set(groups.map((group) => group.tripSlug).filter(Boolean))
  const flexibleJourneys = catalog.filter(
    (journey) => journey.kind === 'trip' && journey.tripSlug && !fixedTripSlugs.has(journey.tripSlug),
  )
  const whatsappUrl = teamWhatsAppUrl('Hello JustTravel360, I would like help choosing a fixed departure journey.')

  return (
    <>
      <Header />
      <main className="jt-departures-page">
        <section className="jt-dep-hero" aria-labelledby="departures-title">
          <div className="jt-dep-hero-bg" aria-hidden="true">
            <Image
              src="/departures-hero.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="jt-dep-hero-img"
            />
          </div>
          <div className="jt-dep-hero-shade" aria-hidden="true" />

          <div className="jt-dep-hero-content">
            <span className="jt-eyebrow">FIXED DEPARTURES</span>
            <h1 id="departures-title">
              <span>Better journeys</span>
              <em>happen together.</em>
            </h1>
            <p>
              Confirmed group dates, small crews and handpicked stays. Choose a journey, hold your seat with{' '}
              {ADVANCE_LABEL} and pay the rest later.
            </p>
            <div className="jt-dep-hero-actions">
              <a className="jt-button jt-button-gold" href="#fixed-departures">
                Browse fixed departures <ArrowRight size={17} aria-hidden="true" />
              </a>
              <Link className="jt-button jt-button-outline" href="#priced-journeys">
                See all bookable journeys
              </Link>
            </div>
          </div>

          <ul className="jt-dep-hero-strip" aria-label="How booking works">
            <li>
              <CalendarDays size={20} aria-hidden="true" />
              <span>
                <strong>Confirmed dates</strong>
                <small>Winter 2027 group departures</small>
              </span>
            </li>
            <li>
              <UsersRound size={20} aria-hidden="true" />
              <span>
                <strong>Small groups</strong>
                <small>Limited seats on every date</small>
              </span>
            </li>
            <li>
              <WalletCards size={20} aria-hidden="true" />
              <span>
                <strong>{ADVANCE_LABEL} to reserve</strong>
                <small>Balance payable later</small>
              </span>
            </li>
          </ul>
        </section>

        <DeparturesShowcase groups={groups} flexibleJourneys={flexibleJourneys} totalDates={departures.length} />

        <section className="jt-final jt-dep-how" aria-labelledby="how-booking-works-title">
          <div className="wrap jt-final-inner">
            <div className="jt-final-copy">
              <span className="jt-eyebrow">RESERVE NOW, PAY THE REST LATER</span>
              <h2 id="how-booking-works-title">
                A seat held with
                <br />
                <em>{ADVANCE_LABEL}.</em>
              </h2>
              <p>
                Every priced journey can be reserved online today. Pay a fixed {ADVANCE_LABEL} booking amount to hold
                your place, then settle the balance with our team before departure.
              </p>
              <div className="jt-final-actions">
                <Link className="jt-button jt-button-gold" href="/departures/book">
                  Start a booking <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a
                  className="jt-button jt-button-outline"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} aria-hidden="true" /> Chat with our team
                </a>
              </div>
              <span className="jt-final-note">
                Secure Razorpay payments are being enabled. Until then, we share a payment link right after you reserve.
              </span>
            </div>

            <aside className="jt-final-journey" aria-label="How the booking amount works">
              <div className="jt-final-photo">
                <Image
                  src="/journey-cta.png"
                  alt="Travellers setting off together on a group journey"
                  fill
                  sizes="(max-width: 900px) 100vw, 48vw"
                />
                <span className="jt-final-photo-tag">THE JUSTTRAVEL360 WAY</span>
                <span className="jt-final-photo-caption">
                  Your seat now.
                  <br />
                  The rest, later.
                </span>
              </div>
              <div className="jt-final-plan">
                <span className="jt-final-plan-kicker">THREE SIMPLE STEPS</span>
                <h3>From reserved to ready</h3>
                <ol className="jt-final-steps">
                  <li>
                    <span>01</span>
                    <div>
                      <strong>Choose &amp; reserve</strong>
                      <small>Pick a journey, date and travellers.</small>
                    </div>
                  </li>
                  <li>
                    <span>02</span>
                    <div>
                      <strong>Pay {ADVANCE_LABEL}</strong>
                      <small>Fixed booking amount via a secure link.</small>
                    </div>
                  </li>
                  <li>
                    <span>03</span>
                    <div>
                      <strong>Balance later</strong>
                      <small>Pay the rest before departure.</small>
                    </div>
                  </li>
                </ol>
              </div>
            </aside>
          </div>
        </section>

        <section className="jt-dep-faq" aria-labelledby="departures-faq-title">
          <div className="wrap jt-dep-faq-grid">
            <div className="jt-dep-faq-copy">
              <span className="jt-eyebrow">GOOD TO KNOW</span>
              <h2 id="departures-faq-title">
                Booking, <em>simply explained.</em>
              </h2>
              <p>
                Booking online is designed to be clear from the first click. If anything is unclear, a real person on
                our travel desk is one message away.
              </p>
              <ul className="jt-dep-faq-points">
                <li>
                  <ShieldCheck size={17} aria-hidden="true" /> Reference and email only you know
                </li>
                <li>
                  <CalendarDays size={17} aria-hidden="true" /> Track your advance and balance anytime
                </li>
              </ul>
              <a
                className="jt-button jt-button-navy"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ask on WhatsApp <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="detail-questions jt-dep-faq-list">
              {faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>
                    {question}
                    <span>+</span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="inner-cta">
          <div className="wrap">
            <span className="eyebrow light">TRAVELLING AS A GROUP?</span>
            <h2>
              Have a date in mind
              <br />
              that isn&apos;t listed?
            </h2>
            <p>Tell us where and when. We&apos;ll check group availability and shape the departure around you.</p>
            <a className="btn btn-light" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Plan a private group <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
