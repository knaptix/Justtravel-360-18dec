import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, Heart, Hotel, Plane, ShieldCheck, Sparkles, UsersRound } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry-button'
import { HotelEnquiryForm } from '@/components/hotel-enquiry-form'
import { CampaignCarousel } from '@/components/campaign-carousel'
import { CuratedPackages } from '@/components/curated-packages'
import { FixedDepartures } from '@/components/fixed-departures'
import { JournalSection } from '@/components/journal-section'
import { TravelBenefitsExperience } from '@/components/travel-benefits-experience'
import type { getDestinationHighlights, getJournalStories, getPromotions, getReviews, getTrips, getUpcomingDepartures } from '@/lib/cms'
import { CustomerReviews } from '@/components/customer-reviews'
import { DestinationCard, DiscoveryReveal } from '@/components/destination-motion'

type Trips = Awaited<ReturnType<typeof getTrips>>
type Destinations = Awaited<ReturnType<typeof getDestinationHighlights>>
type Promotions = Awaited<ReturnType<typeof getPromotions>>
type Departures = Awaited<ReturnType<typeof getUpcomingDepartures>>
type JournalStories = Awaited<ReturnType<typeof getJournalStories>>
type Reviews = Awaited<ReturnType<typeof getReviews>>

const holidayTypes = [
  { title: 'Family holidays', image: '/home-hero-family.png', href: '/family-holidays', icon: UsersRound },
  { title: 'Honeymoon holidays', image: '/bali-coast.png', href: '/honeymoon-holidays', icon: Heart },
  { title: 'International holidays', image: '/trip-australia.png', href: '/trips?region=International', icon: Plane },
  { title: 'Domestic holidays', image: '/kashmir.png', href: '/trips?region=India', icon: Sparkles },
  { title: 'Group tours', image: '/home-hero-group.png', href: '/departures', icon: UsersRound },
  { title: 'Adventure holidays', image: '/spiti.png', href: '/trips?style=Adventure', icon: Sparkles },
  { title: 'Weekend getaways', image: '/trip-andaman-havelock.png', href: '/trips?duration=5', icon: Plane },
  { title: 'Customised holidays', image: '/journey-cta.png', href: '/contact', icon: Heart },
]

const travelServices = [
  { title: 'Holiday planning', description: 'Personalised domestic and international itineraries.', href: '/holiday-packages', icon: Sparkles },
  { title: 'Flight bookings', description: 'Help comparing routes and booking options.', href: '/flights-visa', icon: Plane },
  { title: 'Hotel reservations', description: 'Stays matched to your location and budget.', href: '/hotels', icon: Hotel },
  { title: 'Visa assistance', description: 'Guidance on travel documentation.', href: '/flights-visa', icon: ShieldCheck },
  { title: 'Travel insurance', description: 'Support choosing suitable travel cover.', href: '/contact', icon: BadgeCheck },
  { title: 'Forex assistance', description: 'Ask about foreign currency for your trip.', href: '/contact', icon: BadgeCheck },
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

function HolidayTypeSection() {
  return <section className="jt-holiday-types" aria-labelledby="jt-holiday-types-title"><div className="wrap">
    <div className="jt-section-heading"><div><span className="jt-eyebrow">FIND YOUR PERFECT HOLIDAY</span><h2 id="jt-holiday-types-title">Travel the way<br/>you want to.</h2></div><p>Start with the kind of experience you want. We&apos;ll help you build the rest around it.</p></div>
    <div className="jt-holiday-type-grid">{holidayTypes.map(({ title, image, href, icon: Icon }) => <Link href={href} className="jt-holiday-type" key={title}><Image src={image} alt="" fill sizes="(max-width: 600px) 45vw, (max-width: 1000px) 30vw, 25vw"/><span className="jt-holiday-type-shade"/><span className="jt-holiday-type-copy"><Icon size={18}/><strong>{title}</strong><ArrowRight size={16}/></span></Link>)}</div>
  </div></section>
}

function ServicesSection() {
  return <section className="jt-services" id="services" aria-labelledby="jt-services-title"><div className="wrap jt-services-layout">
    <div className="jt-services-feature">
      <Image src="/journey-cta.png" alt="" fill sizes="(max-width: 900px) 100vw, 42vw" className="jt-services-feature-image"/>
      <div className="jt-services-feature-shade" aria-hidden="true"/>
      <div className="jt-services-feature-copy"><span className="jt-services-eyebrow">OUR TRAVEL SERVICES</span><h2 id="jt-services-title">Everything for a smoother journey.</h2><p>One travel partner for planning, essential arrangements and support along the way.</p><span className="jt-services-route"><span aria-hidden="true"/>From first plans to take-off</span></div>
    </div>
    <div className="jt-services-list" aria-label="Travel services">{travelServices.map(({ title, description, href, icon: Icon }) => <Link className="jt-service-pass" key={title} href={href}><span className="jt-service-stamp"><Icon size={20} aria-hidden="true"/></span><span className="jt-service-pass-copy"><small>TRAVEL DESK</small><strong>{title}</strong><span>{description}</span></span><span className="jt-service-pass-arrow"><ArrowRight size={17} aria-hidden="true"/></span></Link>)}</div>
  </div></section>
}

function HotelEnquirySection() {
  return <section className="jt-hotels" id="hotels"><div className="wrap">
    <div className="jt-section-heading"><div><span className="jt-eyebrow">HOTEL RESERVATIONS</span><h2>Find your perfect stay.</h2></div><p>Tell us what you need and our team can help compare stays by location, room type and budget.</p></div>
    <div className="jt-hotel-highlights"><span><BadgeCheck size={17}/> Room and meal details</span><span><BadgeCheck size={17}/> Options for different budgets</span><span><BadgeCheck size={17}/> Booking and voucher support</span></div>
    <div className="jt-hotel-layout"><div className="jt-hotel-visuals"><div className="jt-hotel-photo jt-hotel-photo-main" role="img" aria-label="A scenic resort stay beside the sea"/><div className="jt-hotel-photo jt-hotel-photo-side" role="img" aria-label="A peaceful island destination"/><div className="jt-hotel-note"><Hotel size={20}/><p>Stay options thoughtfully matched to your journey.</p></div></div><HotelEnquiryForm/></div>
  </div></section>
}

function InspirationSection({ trips }: { trips: Trips }) {
  const ideas = trips.filter(({ data }) => data.featured).slice(0, 3)
  return <section className="jt-inspiration wrap"><div className="jt-section-heading"><div><span className="jt-eyebrow">TRAVEL INSPIRATION</span><h2>Some journeys stay<br/>with you forever.</h2></div><p>Explore a few ideas, then ask our team to tailor the details to your travel dates and budget.</p></div>
    {ideas.length ? <div className="jt-inspiration-grid">{ideas.map(({ slug, data }) => <Link key={slug} href={`/trips/${slug}`} className="jt-inspiration-card"><Image src={data.image} alt="" width={640} height={420}/><div><span>{data.location}</span><h3>{data.title}</h3><p>{data.duration} · {data.description}</p><b>View itinerary <ArrowRight size={15}/></b></div></Link>)}</div> : <p className="jt-empty-note">Our team can help you create a holiday plan from scratch.</p>}
  </section>
}

function WhyChooseSection() {
  return <section className="jt-why-intro"><div className="wrap jt-why-intro-inner"><div><span className="jt-eyebrow">WHY JUSTTRAVEL360</span><h2>More than booking a holiday.<br/><em>We&apos;re here for your journey.</em></h2></div><p>Thoughtful planning, clear quotations and human support help you make informed decisions from your first enquiry through your travel arrangements.</p></div><TravelBenefitsExperience/></section>
}



function FinalPlanningCTA() {
  return <section className="jt-final" aria-labelledby="jt-final-title"><div className="wrap jt-final-inner"><span className="jt-eyebrow">ONE TRAVEL PARTNER FOR EVERY JOURNEY</span><h2 id="jt-final-title">Your next journey<br/><em>starts here.</em></h2><p>Tell us what you&apos;re dreaming of. We&apos;ll help you shape the destination, details and experience around you.</p><div className="jt-final-actions"><EnquiryButton destination="I would like help planning a holiday" className="jt-button jt-button-gold">Plan my holiday <ArrowRight size={17} aria-hidden="true"/></EnquiryButton><a href="https://wa.me/917039673096" target="_blank" rel="noopener noreferrer" className="jt-button jt-button-outline">Chat with our team <ArrowRight size={16} aria-hidden="true"/></a></div><span className="jt-final-note">A few details are all it takes to get started.</span></div></section>
}

export function Homepage({ trips, destinations, promotions, departures, journalStories, reviews }: { trips: Trips; destinations: Destinations; promotions: Promotions; departures: Departures; journalStories: JournalStories; reviews: Reviews }) {
  const featuredTrips = trips.filter(({ data }) => data.featured)
  const internationalTrips = featuredTrips.filter(({ data }) => data.region === 'International')
  const domesticTrips = featuredTrips.filter(({ data }) => data.region === 'India')

  return <>
    <CampaignCarousel promotions={promotions} featuredTrips={featuredTrips}/>
    <FixedDepartures departures={departures}/>
    <CuratedPackages trips={internationalTrips} eyebrow="INTERNATIONAL HOLIDAYS" title="Explore the world, your way." allHref="/trips?region=International" allLabel="View international holidays"/>
    <CuratedPackages trips={domesticTrips} eyebrow="DOMESTIC HOLIDAYS" title="Beautiful journeys begin closer to home." allHref="/trips?region=India" allLabel="View domestic holidays"/>
    <DestinationDiscovery destinations={destinations}/>
    <HolidayTypeSection/>
    <ServicesSection/>
    <HotelEnquirySection/>
    <InspirationSection trips={trips}/>
    <WhyChooseSection/>
    <CustomerReviews reviews={reviews}/>
    <JournalSection stories={journalStories}/>
    <FinalPlanningCTA/>
  </>
}
