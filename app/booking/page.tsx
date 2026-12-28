import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Clock, Mail, MessageCircle, Phone, ShieldCheck, Ticket } from 'lucide-react'
import { FindBooking } from '@/components/find-booking'
import { Footer, Header } from '@/components/site-shell'
import { teamWhatsAppUrl } from '@/lib/booking-format'
import './booking.css'

const pageUrl = 'https://www.justtravel360.in/booking'
const pageDescription =
  'Look up your JustTravel360 booking with your booking reference and email to see your trip details, payment status, documents and next steps.'

export const metadata: Metadata = {
  title: 'Find My Booking | JustTravel360',
  description: pageDescription,
  alternates: { canonical: pageUrl },
  openGraph: {
    title: 'Find My Booking | JustTravel360',
    description: pageDescription,
    url: pageUrl,
    type: 'website',
  },
}

const lookupFaqs: [string, string][] = [
  [
    'What do I need to look up my booking?',
    'Your booking reference (it looks like JT-4KX9Q2) and the email address used when the booking was made. Both are required, so only you can open your trip details.',
  ],
  [
    'I can\u2019t find my booking reference.',
    'Search your inbox and WhatsApp for JustTravel360. The reference sits at the top of your confirmation message and on every payment receipt. If it is still missing, message our team with your name and travel dates.',
  ],
  [
    'The lookup says it can\u2019t find my booking.',
    'Double-check the six characters after JT- and the email on the booking. If you booked through a different email, or someone else booked on your behalf, our team can locate it and link it for you.',
  ],
  [
    'Is it safe to look up my booking here?',
    'Yes. Your details are fetched over an encrypted connection, we ask for both the reference and the booking email, and repeated attempts are slowed down to keep your booking private.',
  ],
]

export default async function FindBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>
}) {
  const params = await searchParams
  const initialReference = typeof params.ref === 'string' ? params.ref : ''

  return (
    <>
      <Header />
      <main>
        <section className="inner-hero bk-hero">
          <div className="wrap">
            <span className="eyebrow">Find my booking</span>
            <h1>
              Your journey, <em>right where you left it.</em>
            </h1>
            <p>
              Look up your trip with the reference from your confirmation and the email you booked with, then check
              your payment status, documents and what comes next.
            </p>
            <ul className="bk-hero-facts">
              <li>
                <ShieldCheck size={16} aria-hidden="true" /> Reference and email only you know
              </li>
              <li>
                <Clock size={16} aria-hidden="true" /> Live payment and document status
              </li>
              <li>
                <Ticket size={16} aria-hidden="true" /> No account or password needed
              </li>
            </ul>
          </div>
        </section>

        <section className="section wrap bk-desk">
          <FindBooking initialReference={initialReference} />

          <aside className="bk-side" aria-label="Help finding your booking">
            <section className="bk-side-card">
              <h2 className="bk-side-title">Where to find your reference</h2>
              <ul className="bk-source-list">
                <li>
                  <span className="bk-source-icon" aria-hidden="true">
                    <Mail size={18} />
                  </span>
                  <div>
                    <strong>Your confirmation email</strong>
                    <p>Look for &ldquo;Booking reference&rdquo; near the top. It always starts with JT-.</p>
                  </div>
                </li>
                <li>
                  <span className="bk-source-icon" aria-hidden="true">
                    <MessageCircle size={18} />
                  </span>
                  <div>
                    <strong>Your WhatsApp chat</strong>
                    <p>Your travel advisor sends the reference with your itinerary summary.</p>
                  </div>
                </li>
                <li>
                  <span className="bk-source-icon" aria-hidden="true">
                    <Ticket size={18} />
                  </span>
                  <div>
                    <strong>Payment receipts</strong>
                    <p>Every receipt for your trip carries the same reference.</p>
                  </div>
                </li>
              </ul>
            </section>

            <section className="bk-side-card bk-side-card--dark">
              <h2 className="bk-side-title">Rather talk to a person?</h2>
              <p>Our travel desk can pull up your booking in seconds, no reference hunting needed.</p>
              <a
                className="bk-side-action"
                href={teamWhatsAppUrl('Hello JustTravel360, I need help finding my booking.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={17} aria-hidden="true" /> WhatsApp the travel desk
              </a>
              <a className="bk-side-action bk-side-action--ghost" href="tel:+917039673096">
                <Phone size={17} aria-hidden="true" /> Call +91 70396 73096
              </a>
              <a className="bk-side-link" href="mailto:justtravelthreesixty@gmail.com">
                <Mail size={15} aria-hidden="true" /> justtravelthreesixty@gmail.com
              </a>
            </section>
          </aside>
        </section>

        <section className="section wrap support-layout bk-help">
          <div>
            <span className="eyebrow">Before you look</span>
            <h2>
              Good to know
              <br />
              before you look.
            </h2>
            <p>Booking lookup is self-serve, but a real person is always one message away.</p>
            <a
              className="btn btn-primary"
              href={teamWhatsAppUrl('Hello JustTravel360, I need help with my booking.')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>
          <div className="detail-questions support-faq">
            {lookupFaqs.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <span>+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="inner-cta">
          <div className="wrap">
            <span className="eyebrow light">READY FOR THE NEXT ONE?</span>
            <h2>
              Found your trip?
              <br />
              Now find the next.
            </h2>
            <p>Our team plans every journey by hand. Browse the trips we are running now.</p>
            <Link className="btn btn-light" href="/trips">
              Explore trips <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
