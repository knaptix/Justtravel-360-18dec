import Link from 'next/link'
import { ArrowRight, BadgeCheck, Compass, Heart, Hotel, MapPin, UsersRound } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry-button'
import { HotelEnquiryForm } from '@/components/hotel-enquiry-form'
import { HeroCarousel } from '@/components/hero-carousel'
import { CuratedPackages } from '@/components/curated-packages'
import { CountUpStat } from '@/components/count-up-stat'
import { TravelBenefitsExperience } from '@/components/travel-benefits-experience'
import type { getCompanyStats, getDestinationHighlights, getTrips } from '@/lib/cms'

type Trips = Awaited<ReturnType<typeof getTrips>>
type CompanyStats = NonNullable<Awaited<ReturnType<typeof getCompanyStats>>>
type DestinationHighlights = Awaited<ReturnType<typeof getDestinationHighlights>>

const companyStoryPhotos = [
  { src: '/home-hero-haveli.png', alt: 'An Indian family exploring a historic haveli courtyard in Jaipur' },
  { src: '/trip-singapore.png', alt: 'A city landmark on a Singapore journey' },
  { src: '/trip-andaman-havelock.png', alt: 'Island scenery from an Andaman escape' },
  { src: '/bali-coast.png', alt: 'A tropical coastline in Bali' },
  { src: '/home-hero-family.png', alt: 'A family getting ready to travel' },
  { src: '/kashmir.png', alt: 'Mountain scenery in Kashmir' },
  { src: '/trip-australia.png', alt: 'A landmark from an Australia trip' },
  { src: '/india-culture.png', alt: 'A cultural experience in India' },
  { src: '/home-hero-group.png', alt: 'Travellers sharing a group journey' },
  { src: '/spiti.png', alt: 'A high mountain view in Spiti' },
  { src: '/trip-almaty.png', alt: 'A city and mountain journey in Almaty' },
  { src: '/andaman-islands.png', alt: 'Clear water around the Andaman Islands' },
]

const specialties = [
  { title: 'Family holidays', headline: 'Make memories that stay forever.', text: 'Comfortable stays, convenient arrangements and experiences for every generation.', image: '/indian-travellers-kashmir.png', icon: UsersRound },
  { title: 'Honeymoon holidays', headline: 'Your new beginning deserves something special.', text: 'Romantic destinations, handpicked stays and thoughtful details made personal.', image: '/bali-coast.png', icon: Heart },
  { title: 'Fixed departure tours', headline: 'Explore more. Travel together.', text: 'Planned group journeys with coordinated arrangements and dedicated assistance.', image: '/trip-singapore.png', icon: Compass },
]
const destinationGroups = [
  { region: 'India', label: 'DOMESTIC HOLIDAYS', heading: 'Explore India', description: 'Big landscapes, vibrant culture and unforgettable breaks closer to home.' },
  { region: 'International', label: 'INTERNATIONAL HOLIDAYS', heading: 'Go beyond borders', description: 'Find your next far-flung escape, from island hideaways to bright city breaks.' },
] as const
const services = [
  ['Domestic holidays', 'Made-to-fit breaks across India.'],
  ['International holidays', 'Personalised itineraries abroad.'],
  ['Hotel reservations', 'Stays suited to your budget.'],
  ['Flight bookings', 'Help finding suitable connections.'],
  ['Visa assistance', 'Guidance for travel documentation.'],
  ['Group tours', 'Planned journeys with a group.'],
  ['Cruise holidays', 'Explore a new way to travel.'],
  ['Travel insurance', 'Support choosing travel cover.'],
  ['Airport transfers', 'Arrange a smoother arrival.'],
  ['F1, cricket & FIFA travel', 'Plan a trip around live sport.'],
]

export function Homepage({ trips, companyStats, destinations }: { trips: Trips; companyStats: CompanyStats | null; destinations: DestinationHighlights }) {
  return <>
    <section className="jt-hero" aria-labelledby="jt-hero-title">
      <HeroCarousel/>
      <div className="jt-hero-content wrap">
        <span className="jt-eyebrow">TRAVEL MADE PERSONAL. SERVICE MADE RELIABLE.</span>
        <h1 id="jt-hero-title">Every journey deserves the <em>right travel partner.</em></h1>
        <p>From memorable family holidays and romantic honeymoon escapes to exciting group departures, we make travel planning easier with personalised experiences, transparent pricing and dependable assistance.</p>
        <div className="jt-specialty-line">Family Holidays <i/> Honeymoon Experiences <i/> Fixed Departure Tours</div>
        <div className="jt-hero-actions"><EnquiryButton className="jt-button jt-button-gold">Plan your holiday <ArrowRight size={17}/></EnquiryButton><Link href="/departures" className="jt-button jt-button-outline">Explore fixed departures</Link><a className="jt-whatsapp-link" href="https://wa.me/918108801090" target="_blank" rel="noopener noreferrer">WhatsApp us <ArrowRight size={16}/></a></div>
      </div>
      <div className="jt-hero-caption"><MapPin size={15}/> Thoughtful journeys, planned around you</div>
    </section>

    <CuratedPackages trips={trips.filter(({ data }) => data.featured)}/>

    {companyStats && <section className="jt-numbers" aria-labelledby="jt-numbers-title"><div className="jt-numbers-inner wrap"><div className="jt-numbers-collage" role="group" aria-label="Travel moments from journeys planned by JustTravel360">{companyStoryPhotos.map(({ src, alt }) => <div key={src} className="jt-numbers-photo" role="img" aria-label={alt} style={{ backgroundImage: `url(${src})` }}/>)}</div><div className="jt-numbers-copy"><span className="jt-eyebrow">{companyStats.data.eyebrow}</span><h2 id="jt-numbers-title" aria-label={`${companyStats.data.heading} ${companyStats.data.highlightedHeading}`}>{companyStats.data.heading}{' '}<em>{companyStats.data.highlightedHeading}</em></h2><p>{companyStats.data.description}</p><div className="jt-numbers-grid">{companyStats.data.stats.map(({ value, label }) => <div className="jt-number" key={label}><CountUpStat value={value} label={label}/><span>{label}</span></div>)}</div></div></div></section>}

    <section className="jt-section jt-specialties wrap" aria-labelledby="specialties-title">
      <div className="jt-section-heading"><div><span className="jt-eyebrow">OUR SPECIALITIES</span><h2 id="specialties-title">Travel experiences<br/>designed around you.</h2></div><p>Every traveller has a different reason to explore. We specialise in creating journeys that match your expectations.</p></div>
      <div className="jt-specialty-grid">{specialties.map(({ title, headline, text, image, icon: Icon }) => <article className="jt-specialty-card" key={title} id={title.toLowerCase().replaceAll(' ', '-')}><div className="jt-card-image" style={{ backgroundImage: `url(${image})` }} role="img" aria-label={title}/><div className="jt-specialty-body"><span className="jt-card-kicker"><Icon size={16}/>{title}</span><h3>{headline}</h3><p>{text}</p><Link href="/contact">Explore {title.toLowerCase()} <ArrowRight size={16}/></Link></div></article>)}</div>
    </section>

    <TravelBenefitsExperience/>

    <section className="jt-departures"><div className="wrap jt-departures-inner"><div><span className="jt-eyebrow">UPCOMING FIXED DEPARTURES</span><h2>Your next adventure<br/>has a date.</h2><p>Join curated group departures and discover incredible destinations with like-minded travellers. Departure details are shared only after they are confirmed by our team.</p><Link className="jt-button jt-button-navy" href="/departures">Explore all group departures <ArrowRight size={17}/></Link></div><div className="jt-departure-status"><span className="jt-status-icon"><Compass size={25}/></span><span className="jt-eyebrow">TRAVEL TOGETHER</span><h3>{trips.length ? 'Let’s find the right journey for you.' : 'New journeys are being planned.'}</h3><p>There are no confirmed group departure dates to display right now. Ask our team about upcoming plans, destinations and current availability.</p><EnquiryButton destination="Fixed departure group tour" className="jt-text-link">Ask about upcoming departures <ArrowRight size={16}/></EnquiryButton></div></div></section>

    <section className="jt-hotels" id="hotels"><div className="wrap"><div className="jt-section-heading"><div><span className="jt-eyebrow">HOTEL RESERVATIONS</span><h2>Find your perfect stay.</h2></div><p>From a family vacation to a honeymoon or a weekend escape, we help you find accommodation that matches your budget, location and preferences.</p></div><div className="jt-hotel-highlights"><span><BadgeCheck size={17}/> Handpicked hotel options</span><span><BadgeCheck size={17}/> Options for different budgets</span><span><BadgeCheck size={17}/> Clear room and meal details</span><span><BadgeCheck size={17}/> Booking and voucher support</span></div><div className="jt-hotel-layout"><div className="jt-hotel-visuals"><div className="jt-hotel-photo jt-hotel-photo-main" role="img" aria-label="A scenic resort stay beside the sea"/><div className="jt-hotel-photo jt-hotel-photo-side" role="img" aria-label="A peaceful island destination"/><div className="jt-hotel-note"><Hotel size={20}/><p>Stay options thoughtfully matched to your journey.</p></div></div><HotelEnquiryForm/></div></div></section>

    <section className="jt-destinations wrap" aria-labelledby="jt-destinations-title"><div className="jt-section-heading"><div><span className="jt-eyebrow">DESTINATION INSPIRATION</span><h2 id="jt-destinations-title">Find your next<br/>favourite destination.</h2></div><p>Choose a home-grown escape or set your sights on somewhere new abroad.</p></div><div className="jt-destination-groups">{destinationGroups.map((group) => { const groupDestinations = destinations.filter(({ data }) => data.region === group.region); if (!groupDestinations.length) return null; return <section className="jt-destination-group" key={group.region} aria-labelledby={`destination-group-${group.region.toLowerCase()}`}><div className="jt-destination-group-heading"><div><span className="jt-eyebrow">{group.label}</span><h3 id={`destination-group-${group.region.toLowerCase()}`}>{group.heading}</h3></div><p>{group.description}</p></div><div className="jt-destination-grid">{groupDestinations.map(({ slug, data }) => <Link href={`/destinations?region=${encodeURIComponent(group.region)}&destination=${encodeURIComponent(data.title)}`} className="jt-destination-card" key={slug} style={{ backgroundImage: `linear-gradient(0deg,rgba(37,43,40,.82) 0%,rgba(37,43,40,.18) 54%,rgba(37,43,40,0) 78%),url(${data.image})` }}><span>{data.title}</span><p>{data.description}</p><b>Explore destination <ArrowRight size={15}/></b></Link>)}</div></section>})}</div><div className="jt-destination-more"><span>Looking for somewhere else? Ask our team to help shape a trip to the destination on your wish list.</span><Link href="/destinations">See all destinations <ArrowRight size={16}/></Link></div></section>

    <section className="jt-services" id="services"><div className="wrap"><div className="jt-section-heading"><div><span className="jt-eyebrow">TRAVEL, THOUGHTFULLY ARRANGED</span><h2>Everything you need<br/>for your next journey.</h2></div><p>Essential travel services through one reliable travel partner, shaped around your plans.</p></div><div className="jt-services-list">{services.map(([service, description])=><Link key={service} href="/contact"><span><strong>{service}</strong><small>{description}</small></span><ArrowRight size={15}/></Link>)}</div></div></section>

    <section className="jt-about"><div className="wrap jt-about-inner"><div><span className="jt-eyebrow">ABOUT JUSTTRAVEL360</span><h2>Travel is better when you have the <em>right partner.</em></h2></div><div><p>JustTravel360 is a travel company focused on making travel planning simpler, more personal and convenient. We specialise in family holidays, honeymoon experiences and fixed departure group tours, alongside complete travel services under one roof.</p><p>Our approach is simple: understand the traveller, recommend suitable options and provide dependable assistance throughout the journey.</p><Link href="/about" className="jt-text-link">Know more about us <ArrowRight size={16}/></Link></div></div></section>

    <section className="jt-reviews"><div className="wrap jt-reviews-inner"><div><span className="jt-eyebrow">CUSTOMER EXPERIENCES</span><h2>Their journeys.<br/>Their memories. Their stories.</h2></div><div><p>We only publish genuine traveller experiences and verified reviews. Find our latest customer feedback on our official Google Business Profile.</p><a href="https://www.google.com/search?q=JustTravel360+reviews" target="_blank" rel="noopener noreferrer" className="jt-text-link">Read customer reviews <ArrowRight size={16}/></a></div></div></section>

    <section className="jt-inspiration wrap"><div className="jt-section-heading"><div><span className="jt-eyebrow">HOLIDAY INSPIRATION</span><h2>Explore a few ideas<br/>for your next journey.</h2></div><p>Examples to get you started. Confirm all prices, inclusions and availability with our travel team.</p></div><div className="jt-inspiration-grid">{trips.slice(0,3).map(({ slug, data })=><Link key={slug} href={`/trips/${slug}`} className="jt-inspiration-card"><img src={data.image} alt=""/><div><span>{data.location}</span><h3>{data.title}</h3><p>{data.duration} · {data.description}</p><b>Ask us about this trip <ArrowRight size={15}/></b></div></Link>)}</div>{trips.length === 0 && <p className="jt-empty-note">Our team can help you create a holiday plan from scratch.</p>}</section>

    <section className="jt-final" aria-labelledby="jt-final-title"><div className="wrap"><span className="jt-eyebrow">Every Journey, Thoughtfully Designed.</span><h2 id="jt-final-title">Your Dreams. Our Expertise.<br/>Extraordinary Journeys.</h2><p>Tell us what matters to you and we’ll shape a journey around your dreams.</p><EnquiryButton destination="I would like help planning a holiday" className="jt-button jt-button-gold">Speak with a travel expert <ArrowRight size={17}/></EnquiryButton></div></section>
  </>
}
