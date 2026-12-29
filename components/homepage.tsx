import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, CarFront, Crown, Eye, Hotel, House, MessageCircle, Plane, ShieldCheck, Ship, Sparkles, Star, TicketCheck, UsersRound, WalletCards } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry-button'
import { HotelEnquiryForm } from '@/components/hotel-enquiry-form'
import { CampaignCarousel } from '@/components/campaign-carousel'
import { CuratedPackages } from '@/components/curated-packages'
import { FixedDepartures } from '@/components/fixed-departures'
import { JournalSection } from '@/components/journal-section'
import type { getDestinationHighlights, getJournalStories, getPromotions, getReviews, getTrips, getUpcomingDepartures } from '@/lib/cms'
import { CustomerReviews } from '@/components/customer-reviews'
import { DestinationCard, DiscoveryReveal, RevealOnScroll } from '@/components/destination-motion'

type Trips = Awaited<ReturnType<typeof getTrips>>
type Destinations = Awaited<ReturnType<typeof getDestinationHighlights>>
type Promotions = Awaited<ReturnType<typeof getPromotions>>
type Departures = Awaited<ReturnType<typeof getUpcomingDepartures>>
type JournalStories = Awaited<ReturnType<typeof getJournalStories>>
type Reviews = Awaited<ReturnType<typeof getReviews>>

const travelServices = [
  { title: 'Visa Assistance', description: 'Hassle-free visa guidance and support.', href: '/flights-visa', icon: ShieldCheck },
  { title: 'Flight & Hotel Bookings', description: 'Best-suited options for every budget.', href: '/holiday-packages', icon: Plane },
  { title: 'Transportation', description: 'Airport transfers and local transportation worldwide.', href: '/contact?interest=transportation', icon: CarFront },
  { title: 'Cruise Holidays', description: 'Domestic and international cruise bookings.', href: '/contact?interest=cruise-holidays', icon: Ship },
  { title: 'Fixed Departures', description: 'Explore the world with planned group tours.', href: '/departures', icon: UsersRound },
  { title: 'Customised Holidays', description: 'Tailor-made trips designed around you.', href: '/contact?interest=customised-holidays', icon: Sparkles },
  { title: 'Luxury Getaways', description: 'Premium experiences and exclusive escapes.', href: '/contact?interest=luxury-getaways', icon: Crown },
  { title: 'Villa Bookings', description: 'Handpicked villas for privacy, comfort and luxury.', href: '/hotels?stay=villa', icon: House },
  { title: 'Sports & Event Tickets', description: 'Ask us about FIFA, Formula 1 and more.', href: '/contact?interest=sports-event-tickets', icon: TicketCheck },
]

function DestinationDiscovery({ destinations }: { destinations: Destinations }) {
  const groups = [
    { region: 'International', label: 'INTERNATIONAL HOLIDAYS', heading: 'Explore the world, your way.' },
    { region: 'India', label: 'DOMESTIC HOLIDAYS', heading: 'Beautiful journeys begin closer to home.' },
  ] as const

  return <section className="jt-destinations wrap" aria-labelledby="jt-destinations-title">
    <DiscoveryReveal className="jt-destinations-intro">
      <div><span className="jt-eyebrow">DESTINATION DISCOVERY</span><h2 id="jt-destinations-title">Start with a place.{' '}Make it your own.</h2></div>
      <p>Find the setting that speaks to you. We&apos;ll help turn it into a journey that feels entirely your own.</p>
    </DiscoveryReveal>
    <div className="jt-destination-groups">{groups.map((group) => {
      const items = destinations.filter(({ data }) => data.region === group.region)
      if (!items.length) return null
      return <section className="jt-destination-group" key={group.region} aria-labelledby={`destination-${group.region.toLowerCase()}`}>
        <DiscoveryReveal className="jt-destination-group-heading"><div><span className="jt-eyebrow">{group.label}</span><h3 id={`destination-${group.region.toLowerCase()}`}>{group.heading}</h3></div></DiscoveryReveal>
        <div className="jt-destination-grid">{items.map(({ slug, data }, index) => <DestinationCard key={slug} href={`/destinations?region=${encodeURIComponent(group.region)}&destination=${encodeURIComponent(data.title)}`} title={data.title} description={data.description} image={data.image} index={index}/>)}</div>
      </section>
    })}</div>
    <DiscoveryReveal className="jt-destination-more"><span>Already have a destination in mind? We can help shape a trip around it.</span><Link href="/destinations">Browse all destinations <ArrowRight size={16}/></Link></DiscoveryReveal>
  </section>
}

function ServicesSection() {
  return <section className="jt-services" id="services" aria-labelledby="jt-services-title"><div className="wrap">
    <div className="jt-services-heading"><span className="jt-eyebrow">OUR SERVICES</span><h2 id="jt-services-title">Everything You Need to Travel</h2><p>One Destination. Endless Travel Possibilities.</p></div>
    <div className="jt-services-list" aria-label="Travel services">{travelServices.map(({ title, description, href, icon: Icon }, index) => <RevealOnScroll className="jt-service-motion" key={title} delay={index * 0.045}><Link className="jt-service-pass" href={href}><span className="jt-service-stamp"><Icon size={22} aria-hidden="true"/></span><span className="jt-service-pass-copy"><strong>{title}</strong><span>{description}</span></span><span className="jt-service-pass-arrow"><ArrowRight size={17} aria-hidden="true"/></span></Link></RevealOnScroll>)}</div>
  </div></section>
}

function HotelEnquirySection() {
  return <section className="jt-hotels" id="hotels"><div className="wrap">
    <div className="jt-section-heading"><div><span className="jt-eyebrow">HOTEL RESERVATIONS</span><h2>Find your perfect stay.</h2></div><p>Tell us what you need and our team can help compare stays by location, room type and budget.</p></div>
    <div className="jt-hotel-highlights"><span><BadgeCheck size={17}/> Room and meal details</span><span><BadgeCheck size={17}/> Options for different budgets</span><span><BadgeCheck size={17}/> Booking and voucher support</span></div>
    <div className="jt-hotel-layout"><div className="jt-hotel-visuals"><div className="jt-hotel-photo jt-hotel-photo-main" role="img" aria-label="A scenic resort stay beside the sea"/><div className="jt-hotel-photo jt-hotel-photo-side" role="img" aria-label="A peaceful island destination"/><div className="jt-hotel-note"><Hotel size={20}/><p>Stay options thoughtfully matched to your journey.</p></div></div><HotelEnquiryForm/></div>
  </div></section>
}

function DealsOffersSection({ promotions }: { promotions: Promotions }) {
  const deals = promotions.slice(0, 3)
  const featured = deals.length === 1
  return <section className="jt-deals wrap" aria-labelledby="jt-deals-title"><div className="jt-section-heading jt-deals-heading"><div><span className="jt-eyebrow">{featured ? 'FEATURED JOURNEY' : 'DEALS & OFFERS'}</span><h2 id="jt-deals-title">{featured ? <>The season&apos;s<br/>headline escape.</> : <>A little more value<br/>for your next journey.</>}</h2></div><p>{featured ? 'Our newest itinerary, with 22 cherry-blossom departures through March and April 2027.' : 'Explore our current travel offers, curated by the JustTravel360 team.'}</p></div>
    {deals.length ? <div className={`jt-deals-grid${featured ? ' jt-deals-grid--single' : ''}`}>{deals.map(({ slug, data }, index) => <RevealOnScroll className="jt-deal-motion" key={slug} delay={index * 0.08}><article className="jt-deal-card"><Link href={data.tripSlug ? `/trips/${data.tripSlug}` : `/contact?interest=deal&offer=${encodeURIComponent(data.title)}`} className="jt-deal-image"><Image src={data.image} alt={featured ? `${data.title}, ${data.destination}` : ''} fill sizes={featured ? '(max-width: 900px) 100vw, 58vw' : '(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw'}/><span>{data.eyebrow}</span></Link><div className="jt-deal-copy"><span className="jt-deal-destination">{data.destination}</span><h3>{data.title}</h3><p>{data.description}</p><div className="jt-deal-footer">{typeof data.priceFrom === 'number' && <strong>From {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(data.priceFrom)}</strong>}<Link href={data.tripSlug ? `/trips/${data.tripSlug}` : `/contact?interest=deal&offer=${encodeURIComponent(data.title)}`}>{data.ctaLabel} <ArrowRight size={15} aria-hidden="true"/></Link></div></div></article></RevealOnScroll>)}</div> : <RevealOnScroll className="jt-deals-empty"><div className="jt-deals-ticket"><span className="jt-deals-ticket-mark" aria-hidden="true">JT</span><span className="jt-deals-ticket-copy"><span className="jt-eyebrow">MADE AROUND YOUR NEXT TRIP</span><strong>New offers are on the way.</strong><span>Tell us where you&apos;re dreaming of going and we&apos;ll find an offer that fits.</span></span><Link href="/contact">Ask about deals <ArrowRight size={16} aria-hidden="true"/></Link></div></RevealOnScroll>}
  </section>
}

function WhyChooseSection() {
  const reasons = [
    { title: 'Trust', description: 'Rated 4.9 on Google', icon: Star },
    { title: 'Experience', description: '800+ Happy Travellers', icon: UsersRound },
    { title: 'Responsiveness', description: 'Instant Replies & Quick Assistance', icon: MessageCircle },
    { title: 'Transparency', description: 'No Hidden Surprises', icon: Eye },
    { title: 'Flexibility', description: 'Flexible Payments & Easy Refund Assistance', icon: WalletCards },
  ]
  return <section className="jt-why-choose" aria-labelledby="jt-why-choose-title"><div className="wrap"><div className="jt-why-choose-heading"><span className="jt-eyebrow">WHY CHOOSE US</span><h2 id="jt-why-choose-title">Why Choose JustTravel360?</h2><p>Your Travel. Our Commitment. Your Peace of Mind. ❤️</p></div><div className="jt-why-choose-grid">{reasons.map(({ title, description, icon: Icon }, index) => <RevealOnScroll className="jt-why-motion" key={title} delay={index * 0.06}><article className="jt-why-choose-card"><span className="jt-why-choose-icon"><Icon size={22} aria-hidden="true"/></span><h3>{title}</h3><p>{description}</p></article></RevealOnScroll>)}</div></div></section>
}



function FinalPlanningCTA() {
  return <section className="jt-final" aria-labelledby="jt-final-title"><div className="wrap jt-final-inner"><div className="jt-final-copy"><span className="jt-eyebrow">ONE TRAVEL PARTNER FOR EVERY JOURNEY</span><h2 id="jt-final-title">Your next journey<br/><em>starts here.</em></h2><p>Tell us what you&apos;re dreaming of. We&apos;ll help you shape the destination, details and experience around you.</p><div className="jt-final-actions"><EnquiryButton destination="I would like help planning a holiday" className="jt-button jt-button-gold">Plan my holiday <ArrowRight size={17} aria-hidden="true"/></EnquiryButton><a href="https://wa.me/917039673096" target="_blank" rel="noopener noreferrer" className="jt-button jt-button-outline">Chat with our team <ArrowRight size={16} aria-hidden="true"/></a></div><span className="jt-final-note">A few details are all it takes to get started.</span></div><aside className="jt-final-journey" aria-label="How we shape your journey"><div className="jt-final-photo"><Image src="/andaman-islands.png" alt="A quiet tropical beach in the Andaman Islands" fill sizes="(max-width: 800px) 100vw, 48vw"/><span className="jt-final-photo-tag">A PLACE TO BEGIN</span><span className="jt-final-photo-caption">Make room for the moments<br/>you&apos;ll remember.</span></div><div className="jt-final-plan"><span className="jt-final-plan-kicker">THE JUSTTRAVEL360 WAY</span><h3>From first idea to take-off</h3><ol className="jt-final-steps"><li><span>01</span><div><strong>Tell us what you love</strong><small>Your pace, interests and wish list.</small></div></li><li><span>02</span><div><strong>We shape the details</strong><small>A thoughtful plan, made for you.</small></div></li><li><span>03</span><div><strong>Travel with confidence</strong><small>Real support, all along the way.</small></div></li></ol></div></aside></div></section>
}

export function Homepage({ trips, destinations, promotions, departures, journalStories, reviews }: { trips: Trips; destinations: Destinations; promotions: Promotions; departures: Departures; journalStories: JournalStories; reviews: Reviews }) {
  const promotedTripSlugs = promotions.map(({ data }) => data.tripSlug).filter((slug): slug is string => Boolean(slug))
  const featuredTrips = trips
    .filter(({ data }) => data.featured)
    .sort((first, second) => Number(promotedTripSlugs.includes(second.slug)) - Number(promotedTripSlugs.includes(first.slug)))
  const internationalTrips = featuredTrips.filter(({ data }) => data.region === 'International')
  const domesticTrips = featuredTrips.filter(({ data }) => data.region === 'India')

  return <>
    <CampaignCarousel promotions={promotions} featuredTrips={featuredTrips}/>
    <FixedDepartures departures={departures}/>
    <CuratedPackages trips={internationalTrips} featuredSlugs={promotedTripSlugs} eyebrow="INTERNATIONAL HOLIDAYS" title="Explore the world, your way." allHref="/trips?region=International" allLabel="View international holidays"/>
    <CuratedPackages trips={domesticTrips} eyebrow="DOMESTIC HOLIDAYS" title="Beautiful journeys begin closer to home." allHref="/trips?region=India" allLabel="View domestic holidays"/>
    <DestinationDiscovery destinations={destinations}/>
    <ServicesSection/>
    <HotelEnquirySection/>
    <DealsOffersSection promotions={promotions}/>
    <WhyChooseSection/>
    <CustomerReviews reviews={reviews}/>
    <JournalSection stories={journalStories}/>
    <FinalPlanningCTA/>
  </>
}
