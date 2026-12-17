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
import type { getDestinationHighlights, getJournalStories, getPromotions, getTrips, getUpcomingDepartures } from '@/lib/cms'

type Trips = Awaited<ReturnType<typeof getTrips>>
type Destinations = Awaited<ReturnType<typeof getDestinationHighlights>>
type Promotions = Awaited<ReturnType<typeof getPromotions>>
type Departures = Awaited<ReturnType<typeof getUpcomingDepartures>>
type JournalStories = Awaited<ReturnType<typeof getJournalStories>>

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
    { region: 'International', label: 'INTERNATIONAL HOLIDAYS', heading: 'Explore the world, your way.', description: 'From island stays to city breaks, find a journey that fits your pace and plans.' },
    { region: 'India', label: 'DOMESTIC HOLIDAYS', heading: 'Beautiful journeys begin closer to home.', description: 'Discover India through mountain escapes, island breaks and rich local culture.' },
  ] as const

  return <section className="jt-destinations wrap" aria-labelledby="jt-destinations-title">
    <div className="jt-section-heading"><div><span className="jt-eyebrow">DESTINATION DISCOVERY</span><h2 id="jt-destinations-title">Start with a place.<br/>Make it your own.</h2></div><p>Browse a few ideas by region, then explore the details that matter to your journey.</p></div>
    <div className="jt-destination-groups">{groups.map((group) => {
      const items = destinations.filter(({ data }) => data.region === group.region)
      if (!items.length) return null
      return <section className="jt-destination-group" key={group.region} aria-labelledby={`destination-${group.region.toLowerCase()}`}>
        <div className="jt-destination-group-heading"><div><span className="jt-eyebrow">{group.label}</span><h3 id={`destination-${group.region.toLowerCase()}`}>{group.heading}</h3></div><p>{group.description}</p></div>
        <div className="jt-destination-grid">{items.map(({ slug, data }) => <Link href={`/destinations?region=${encodeURIComponent(group.region)}&destination=${encodeURIComponent(data.title)}`} className="jt-destination-card" key={slug} style={{ backgroundImage: `linear-gradient(0deg,rgba(20,45,70,.86) 0%,rgba(20,45,70,.24) 55%,rgba(20,45,70,0) 82%),url(${data.image})` }}><span>{data.title}</span><p>{data.description}</p><b>Explore destination <ArrowRight size={15}/></b></Link>)}</div>
      </section>
    })}</div>
    <div className="jt-destination-more"><span>Already have a destination in mind? We can help shape a trip around it.</span><Link href="/destinations">Browse all destinations <ArrowRight size={16}/></Link></div>
  </section>
}

function HolidayTypeSection() {
  return <section className="jt-holiday-types" aria-labelledby="jt-holiday-types-title"><div className="wrap">
    <div className="jt-section-heading"><div><span className="jt-eyebrow">FIND YOUR PERFECT HOLIDAY</span><h2 id="jt-holiday-types-title">Travel the way<br/>you want to.</h2></div><p>Start with the kind of experience you want. We&apos;ll help you build the rest around it.</p></div>
    <div className="jt-holiday-type-grid">{holidayTypes.map(({ title, image, href, icon: Icon }) => <Link href={href} className="jt-holiday-type" key={title}><Image src={image} alt="" fill sizes="(max-width: 600px) 45vw, (max-width: 1000px) 30vw, 25vw"/><span className="jt-holiday-type-shade"/><span className="jt-holiday-type-copy"><Icon size={18}/><strong>{title}</strong><ArrowRight size={16}/></span></Link>)}</div>
  </div></section>
}

function ServicesSection() {
  return <section className="jt-services" id="services"><div className="wrap">
    <div className="jt-section-heading"><div><span className="jt-eyebrow">OUR TRAVEL SERVICES</span><h2>Everything for a<br/>smoother journey.</h2></div><p>One travel partner for planning, essential arrangements and support along the way.</p></div>
    <div className="jt-services-list">{travelServices.map(({ title, description, href, icon: Icon }) => <Link key={title} href={href}><span className="jt-service-icon"><Icon size={19}/></span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight size={16}/></Link>)}</div>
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

function ReviewsSection() {
  return <section className="jt-reviews"><div className="wrap jt-reviews-inner"><div><span className="jt-eyebrow">REAL TRAVELLERS. REAL EXPERIENCES.</span><h2>Hear it from the people<br/>who travelled with us.</h2></div><div><p>Read current feedback on our Google Business Profile. We share reviews from the source so you can see the latest traveller experiences.</p><a href="https://www.google.com/search?q=JustTravel360+reviews" target="_blank" rel="noopener noreferrer" className="jt-text-link">Read verified Google reviews <ArrowRight size={16}/></a></div></div></section>
}

function FinalPlanningCTA() {
  return <section className="jt-final" aria-labelledby="jt-final-title"><div className="wrap"><span className="jt-eyebrow">ONE TRAVEL PARTNER FOR EVERY JOURNEY</span><h2 id="jt-final-title">Tell us where you want to go.<br/>We&apos;ll help you get there.</h2><p>Share a few details and our team will help you explore the right holiday options.</p><div className="jt-final-actions"><EnquiryButton destination="I would like help planning a holiday" className="jt-button jt-button-gold">Plan my holiday <ArrowRight size={17}/></EnquiryButton><a href="https://wa.me/917039673096" target="_blank" rel="noopener noreferrer" className="jt-button jt-button-outline">WhatsApp us <ArrowRight size={16}/></a></div></div></section>
}

export function Homepage({ trips, destinations, promotions, departures, journalStories }: { trips: Trips; destinations: Destinations; promotions: Promotions; departures: Departures; journalStories: JournalStories }) {
  const featuredTrips = trips.filter(({ data }) => data.featured)
  const internationalTrips = featuredTrips.filter(({ data }) => data.region === 'International')
  const domesticTrips = featuredTrips.filter(({ data }) => data.region === 'India')

  return <>
    <CampaignCarousel promotions={promotions} featuredTrips={featuredTrips}/>
    <FixedDepartures departures={departures}/>
    <CuratedPackages trips={internationalTrips} eyebrow="INTERNATIONAL HOLIDAYS" title="Explore the world, your way." description="From island stays to bright city breaks, find a journey that fits your pace and plans." allHref="/trips?region=International" allLabel="View international holidays"/>
    <CuratedPackages trips={domesticTrips} eyebrow="DOMESTIC HOLIDAYS" title="Beautiful journeys begin closer to home." description="Discover India through mountain escapes, island breaks and rich local culture." allHref="/trips?region=India" allLabel="View domestic holidays"/>
    <DestinationDiscovery destinations={destinations}/>
    <HolidayTypeSection/>
    <ServicesSection/>
    <HotelEnquirySection/>
    <InspirationSection trips={trips}/>
    <WhyChooseSection/>
    <ReviewsSection/>
    <JournalSection stories={journalStories}/>
    <FinalPlanningCTA/>
  </>
}
