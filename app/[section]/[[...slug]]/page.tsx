import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Header, Footer } from '@/components/site-shell'
import { DiscoveryPage, TripDetailPage } from '@/components/trip-pages'
import { AboutPage, ContactPage, isPolicySlug, PolicyPage, StoriesPage, SupportPage } from '@/components/info-pages'
import { getTrips } from '@/lib/cms'
import { Gallery } from '@/components/gallery'
import { BookingPreview } from '@/components/booking-preview'

export default async function Inner({ params, searchParams }: { params: Promise<{ section: string; slug?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { section, slug = [] } = await params
  if (slug.length > 1 || (slug.length && section !== 'trips' && section !== 'policies')) notFound()
  const query = await searchParams
  let content: React.ReactNode
  if (section === 'trips' || section === 'destinations') {
    const trips = await getTrips()
    if (section === 'trips' && slug.length) {
      const trip = trips.find(item => item.slug === slug[0])
      if (!trip) notFound()
      content = <TripDetailPage trip={trip} trips={trips}/>
    } else content = <DiscoveryPage trips={trips} query={query} destinations={section === 'destinations'}/>
  } else if (section === 'gallery') content = <Gallery/>
  else if (section === 'plan') { const trips = await getTrips(); content = <BookingPreview trips={trips.map(({ slug, data }) => ({ slug, title: data.title }))} initialTrip={typeof query.trip === 'string' ? query.trip : undefined}/> }
  else if (section === 'about') content = <AboutPage/>
  else if (section === 'stories') content = <StoriesPage/>
  else if (section === 'contact') content = <ContactPage/>
  else if (section === 'support' || section === 'faq') content = <SupportPage/>
  else if (section === 'policies') {
    if (slug[0] && !isPolicySlug(slug[0])) notFound()
    content = <PolicyPage slug={slug[0]}/>
  } else if (section === 'departures') content = <><section className="inner-hero"><div className="wrap"><span className="eyebrow">BETTER TOGETHER</span><h1>Come solo. Leave with stories.</h1><p>Good places are even better with good people.</p></div></section><section className="section wrap"><div className="empty-state"><h2>New journeys are being planned.</h2><p>There are no confirmed group departure dates to display right now. Contact our team to ask about upcoming plans, destinations and current availability.</p><Link href="/trips" className="text-link">Explore trips <ArrowRight size={16}/></Link></div></section></>
  else if (section === 'experiences') content = <><section className="inner-hero"><div className="wrap"><span className="eyebrow">TRAVEL YOUR WAY</span><h1>Find the feeling you came for.</h1><p>Adventure, connection, quiet moments — there is more than one way to travel.</p></div></section><section className="section wrap"><div className="section-heading"><div><span className="eyebrow">FOLLOW YOUR CURIOSITY</span><h2>There&apos;s a trip for every kind of you.</h2></div></div><div className="experience-list">{[['Adventure','Adventure'],['Mountain Escapes','Mountains'],['Road Trips','Road Trip'],['Romantic Getaways','Romance'],['Island Life','Beach'],['Culture & Local Experiences','Culture']].map(([label, style]) => <Link key={label} href={`/trips?style=${encodeURIComponent(style)}`}>{label}<ArrowRight size={20}/></Link>)}</div></section></>
  else if (section === 'booking') content = <><section className="inner-hero"><div className="wrap"><span className="eyebrow">YOUR JOURNEY</span><h1>Find your booking.</h1><p>Your booking details deserve to stay private.</p></div></section><section className="section wrap"><div className="empty-state"><h2>Need a hand with your booking?</h2><p>Online booking lookup is not yet available. Contact our team for assistance.</p><a href="https://wa.me/917039673096" target="_blank" rel="noopener noreferrer" className="text-link">Contact our team on WhatsApp <ArrowRight size={16}/></a></div></section></>
  else notFound()
  return <><Header/><main>{content}</main><Footer/></>
}
