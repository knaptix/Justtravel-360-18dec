import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Header, Footer } from '@/components/site-shell'
import { DiscoveryPage, TripDetailPage } from '@/components/trip-pages'
import { AboutPage, ContactPage, isPolicySlug, PolicyPage, StoriesPage, SupportPage } from '@/components/info-pages'
import { getTrips } from '@/lib/cms'
import { Gallery } from '@/components/gallery'
import { BookingPreview } from '@/components/booking-preview'
import { DeparturesPage, FlightsVisaPage, HotelsPage, PackagesPage, SpecialityPage } from '@/components/service-pages'
import '../../service-pages.css'
import '../../hotel-enquiry.css'
import type { Metadata } from 'next'

const seoPages: Record<string, { title: string; description: string }> = {
  'family-holidays': { title: 'Family Holiday Packages from India | JustTravel360', description: 'Plan a personalised family holiday with destination ideas, family-friendly stays and experiences for every age. Enquire with JustTravel360.' },
  'honeymoon-holidays': { title: 'Honeymoon Packages & Romantic Holidays | JustTravel360', description: 'Explore romantic honeymoon destinations, boutique stays and tailored experiences with personal planning support from JustTravel360.' },
  departures: { title: 'Fixed Departure Group Tours | JustTravel360', description: 'Explore fixed departure group tour ideas and ask about upcoming schedules, itineraries and availability with JustTravel360.' },
  hotels: { title: 'Hotel & Resort Reservations | JustTravel360', description: 'Get hotel booking assistance for destinations across India and abroad. Compare room types, meal plans and facilities with JustTravel360.' },
  'holiday-packages': { title: 'Domestic & International Holiday Packages | JustTravel360', description: 'Browse trip ideas and request tailored domestic or international holiday packages with JustTravel360.' },
  'flights-visa': { title: 'Flight Booking & Visa Assistance | JustTravel360', description: 'Get help with domestic and international flight enquiries, visa documentation guidance and travel document information.' },
  destinations: { title: 'Travel Destinations & Holiday Ideas | JustTravel360', description: 'Discover domestic and international travel destinations and explore sample journeys from JustTravel360.' },
  trips: { title: 'Customisable Holiday Packages & Trips | JustTravel360', description: 'Explore customisable sample itineraries and request current pricing, inclusions and availability.' },
  about: { title: 'About JustTravel360 | Your Personal Travel Partner', description: 'Learn about JustTravel360’s thoughtful approach to personalised holidays, travel planning and human support.' },
  contact: { title: 'Plan Your Next Holiday | Contact JustTravel360', description: 'Share your travel dreams with JustTravel360. Get personalised holiday planning, expert guidance and dedicated support from our Mumbai team.' },
  experiences: { title: 'Travel Experiences & Holiday Styles | JustTravel360', description: 'Find adventure, mountain escapes, road trips, romantic getaways and local experiences with JustTravel360.' },
  gallery: { title: 'Travel Gallery | JustTravel360', description: 'Explore travel inspiration and destination imagery from JustTravel360.' },
  stories: { title: 'Travel Stories & Inspiration | JustTravel360', description: 'Find inspiration for your next journey with JustTravel360.' },
  support: { title: 'Travel FAQs & Booking Assistance | JustTravel360', description: 'Find answers to common travel questions and contact the JustTravel360 team for booking assistance.' },
  faq: { title: 'Travel FAQs & Booking Assistance | JustTravel360', description: 'Find answers to common travel questions and contact the JustTravel360 team for booking assistance.' },
  booking: { title: 'Booking Assistance | JustTravel360', description: 'Get help with an existing JustTravel360 booking by contacting the travel team directly.' },
  plan: { title: 'Plan Your Trip | JustTravel360', description: 'Explore a booking experience preview and get help planning your next journey with JustTravel360.' },
  policies: { title: 'Travel Policies & Booking Information | JustTravel360', description: 'Review important travel, booking, privacy and cancellation information from JustTravel360.' },
}

export async function generateMetadata({ params }: { params: Promise<{ section: string; slug?: string[] }> }): Promise<Metadata> {
  const { section, slug = [] } = await params
  if (section === 'trips' && slug[0]) {
    const trip = (await getTrips()).find((item) => item.slug === slug[0])
    if (trip) {
      const title = `${trip.data.title} | JustTravel360`
      const description = trip.data.description.slice(0, 155)
      const url = `https://www.justtravel360.in/trips/${trip.slug}`
      return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: 'JustTravel360', type: 'article' } }
    }
  }
  const page = seoPages[section]
  if (!page) return {}
  const policyLabels: Record<string, string> = { terms: 'Terms & Conditions', privacy: 'Privacy Policy', booking: 'Booking & Payment', cancellation: 'Cancellation & Refunds' }
  const label = section === 'policies' && slug[0] ? policyLabels[slug[0]] : undefined
  const title = label ? `${label} | JustTravel360` : page.title
  const description = label ? `${label} information for JustTravel360 travellers. Contact the team for the applicable terms before booking.` : page.description
  const suffix = section === 'policies' && slug[0] ? `/${slug[0]}` : ''
  const url = `https://www.justtravel360.in/${section}${suffix}`
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: 'JustTravel360', type: 'website' } }
}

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
  } else if (section === 'family-holidays' || section === 'honeymoon-holidays') content = <SpecialityPage kind={section}/>
  else if (section === 'hotels') content = <HotelsPage/>
  else if (section === 'holiday-packages') content = <PackagesPage/>
  else if (section === 'flights-visa') content = <FlightsVisaPage/>
  else if (section === 'departures') {
    const trips = await getTrips()
    content = <DeparturesPage trips={trips.map(({ slug, data }) => ({ slug, data: { title: data.title, location: data.location, duration: data.duration, category: data.category, image: data.image, description: data.description, region: data.region } }))}/>
  }
  else if (section === 'gallery') content = <Gallery/>
  else if (section === 'plan') { const trips = await getTrips(); content = <BookingPreview trips={trips.map(({ slug, data }) => ({ slug, title: data.title }))} initialTrip={typeof query.trip === 'string' ? query.trip : undefined}/> }
  else if (section === 'about') content = <AboutPage/>
  else if (section === 'stories') content = <StoriesPage/>
  else if (section === 'contact') content = <ContactPage initialDestination={typeof query.destination === 'string' ? query.destination.slice(0, 120) : ''} initialTravelWindow={typeof query.month === 'string' ? query.month.slice(0, 60) : ''}/>
  else if (section === 'support' || section === 'faq') content = <SupportPage/>
  else if (section === 'policies') {
    if (slug[0] && !isPolicySlug(slug[0])) notFound()
    content = <PolicyPage slug={slug[0]}/>
  }
  else if (section === 'experiences') content = <><section className="inner-hero"><div className="wrap"><span className="eyebrow">TRAVEL YOUR WAY</span><h1>Find the feeling you came for.</h1><p>Adventure, connection, quiet moments — there is more than one way to travel.</p></div></section><section className="section wrap"><div className="section-heading"><div><span className="eyebrow">FOLLOW YOUR CURIOSITY</span><h2>There&apos;s a trip for every kind of you.</h2></div></div><div className="experience-list">{[['Adventure','Adventure'],['Mountain Escapes','Mountains'],['Road Trips','Road Trip'],['Romantic Getaways','Romance'],['Island Life','Beach'],['Culture & Local Experiences','Culture']].map(([label, style]) => <Link key={label} href={`/trips?style=${encodeURIComponent(style)}`}>{label}<ArrowRight size={20}/></Link>)}</div></section></>
  else if (section === 'booking') content = <><section className="inner-hero"><div className="wrap"><span className="eyebrow">YOUR JOURNEY</span><h1>Find your booking.</h1><p>Your booking details deserve to stay private.</p></div></section><section className="section wrap"><div className="empty-state"><h2>Need a hand with your booking?</h2><p>Online booking lookup is not yet available. Contact our team for assistance.</p><a href="https://wa.me/918108801090" target="_blank" rel="noopener noreferrer" className="text-link">Contact our team on WhatsApp <ArrowRight size={16}/></a></div></section></>
  else notFound()
  return <><Header/><main>{content}</main><Footer/></>
}
