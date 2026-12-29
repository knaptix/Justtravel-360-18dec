import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, LogOut } from 'lucide-react'
import { Footer, Header } from '@/components/site-shell'
import { TeamBookings } from '@/components/team-bookings'
import { TeamSignIn } from '@/components/team-sign-in'
import { listBookings } from '@/lib/bookings'
import { getTrips } from '@/lib/cms'
import { hasTeamSession, isTeamDeskConfigured } from '@/lib/team-auth'
import { signOutTeam } from './actions'
import '../booking.css'

export const metadata: Metadata = {
  title: 'Booking desk | JustTravel360 team',
  description: 'Internal desk for JustTravel360 to manage traveller bookings.',
  robots: { index: false, follow: false },
}

export default async function TeamBookingDeskPage() {
  const configured = isTeamDeskConfigured()
  const signedIn = configured && (await hasTeamSession())

  const bookings = signedIn ? await listBookings() : []
  const trips = signedIn ? (await getTrips()).map(({ slug, data }) => ({ slug, title: data.title, location: data.location })) : []

  return (
    <>
      <Header />
      <main className="bk-deskpage wrap">
        {!configured ? (
          <section className="bk-gate" aria-labelledby="team-locked-title">
            <span className="eyebrow">Team only</span>
            <h1 id="team-locked-title">The booking desk is still locked</h1>
            <p>
              Set a team passphrase to open this page. Add the environment variable{' '}
              <code className="bk-mono">BOOKING_TEAM_KEY</code> with at least 12 characters to the project, then
              reload.
            </p>
            <p className="bk-gate-note">
              Once it is set, anyone with the passphrase can add bookings and update their status. Travellers never
              come here: they use the Find Booking page with their reference and email.
            </p>
            <p>
              <Link className="bk-text-link" href="/booking">
                <ArrowLeft size={15} aria-hidden="true" /> Back to Find Booking
              </Link>
            </p>
          </section>
        ) : !signedIn ? (
          <section className="bk-gate" aria-labelledby="team-signin-title">
            <span className="eyebrow">Team only</span>
            <h1 id="team-signin-title">Booking desk</h1>
            <p>Sign in with the desk passphrase to add a booking, update its status or record a payment.</p>
            <TeamSignIn />
            <p className="bk-gate-note">
              Travellers never need this page. They use the Find Booking page with their reference and email.
            </p>
          </section>
        ) : (
          <>
            <header className="bk-desk-head">
              <div>
                <span className="eyebrow">Team desk</span>
                <h1>Bookings on file</h1>
                <p>
                  {bookings.length === 0
                    ? 'Add your first booking below. Travellers look it up with the reference and email you enter.'
                    : `${bookings.length} ${bookings.length === 1 ? 'booking' : 'bookings'} on file. Changes here show on the traveller’s Find Booking page straight away.`}
                </p>
              </div>
              <form action={signOutTeam}>
                <button type="submit" className="bk-signout">
                  <LogOut size={15} aria-hidden="true" /> Sign out
                </button>
              </form>
            </header>
            <div className="bk-team-grid">
              <TeamBookings bookings={bookings} trips={trips} />
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  )
}
