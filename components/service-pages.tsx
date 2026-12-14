import Link from 'next/link'
import { ArrowRight, Check, Heart, Hotel, MapPin, Plane, Users } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry-button'
import { HotelEnquiryForm } from '@/components/hotel-enquiry-form'
import { DepartureExplorer, type DepartureTrip } from '@/components/departure-explorer'

const phone = '918108801090'
const wa = (message: string) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

function ServiceFaq({ items }: { items: [string, string][] }) {
  return <section className="service-section service-faq"><span className="service-eyebrow">GOOD TO KNOW</span><h2>Frequently asked questions.</h2><div>{items.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section>
}

const pageData = {
  'family-holidays': {
    eyebrow: 'FAMILY HOLIDAYS',
    title: 'Beautiful Holidays. Unforgettable Family Memories.',
    intro: 'Thoughtfully planned family holidays make space for every age, pace and personality. Tell us what your family enjoys and we’ll shape a comfortable itinerary around it.',
    points: ['Domestic and international destination ideas', 'Family-friendly stays and room recommendations', 'Experiences for different ages and interests', 'Transfers and a customised day-by-day plan'],
    ideas: ['Kashmir', 'Andaman', 'Bali', 'Australia'],
    kind: 'Family Holiday',
  },
  'honeymoon-holidays': {
    eyebrow: 'HONEYMOON HOLIDAYS',
    title: 'Begin Your Forever With an Extraordinary Journey.',
    intro: 'A honeymoon should feel personal, unhurried and unmistakably yours. We can help you compare romantic stays and experiences, from quiet beaches to mountain escapes.',
    points: ['Romantic destination recommendations', 'Boutique and resort stay options', 'Beach, mountain and private experiences', 'Special arrangements and tailored packages'],
    ideas: ['Bali', 'Maldives', 'Thailand', 'Kashmir'],
    kind: 'Honeymoon',
  },
} as const

export function SpecialityPage({ kind }: { kind: 'family-holidays' | 'honeymoon-holidays' }) {
  const page = pageData[kind]
  return <div className={`service-page ${kind}`}>
    <section className="service-hero"><div className="service-hero-copy"><span className="service-eyebrow">{page.eyebrow}</span><h1>{page.title}</h1><p>{page.intro}</p><div className="service-actions"><EnquiryButton holidayType={page.kind} enquiryContext={page.kind} className="service-primary">Plan Your {kind === 'family-holidays' ? 'Family Holiday' : 'Honeymoon'} <ArrowRight size={17}/></EnquiryButton><a className="service-secondary" href={wa(`Hello JustTravel360, I’d like help planning a ${page.kind.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">Chat with our travel expert</a></div></div><div className="service-hero-image" role="img" aria-label={kind === 'family-holidays' ? 'Family enjoying a scenic holiday together' : 'A couple enjoying a romantic destination'} /></section>
    <section className="service-section service-intro"><div><span className="service-eyebrow">MADE AROUND YOU</span><h2>Good journeys start with the right details.</h2></div><ul className="service-checklist">{page.points.map(point => <li key={point}><Check size={18}/>{point}</li>)}</ul></section>
    <section className="service-section service-destinations"><div className="service-section-heading"><div><span className="service-eyebrow">A FEW PLACES TO BEGIN</span><h2>Explore ideas for your next story.</h2></div><p>These are inspiration, not a list of live offers. Ask our team about current options and availability.</p></div><div className="service-destination-grid">{page.ideas.map((place, i) => <Link key={place} href={`/destinations?destination=${encodeURIComponent(place)}`} className={`service-destination destination-${i}`}><span>{place}</span><ArrowRight size={18}/></Link>)}</div></section>
    <ServiceFaq items={kind === 'family-holidays' ? [['Can the itinerary suit different age groups?', 'Yes. Share the ages, interests, pace and accessibility needs of your travellers so the team can discuss a suitable plan.'], ['Are the destinations and stays confirmed?', 'Destination ideas are inspiration only. Accommodation, availability, inclusions and pricing are confirmed for your dates before booking.'], ['Can you arrange transfers and hotels?', 'Tell the team what support you need. Suitable hotel and transfer options depend on your destination, dates and availability.']] : [['Can we choose our honeymoon destination?', 'Yes. Share the kind of setting and experience you prefer, and the team can discuss destinations that fit your dates and budget.'], ['Can you arrange special experiences?', 'You can request private stays or special touches; these depend on destination availability and must be confirmed before booking.'], ['Are resort prices or availability guaranteed?', 'No. Rates and availability are checked for your selected dates and confirmed by the team before you decide.']]}/>
    <section className="service-bottom-cta"><div><span className="service-eyebrow">YOUR NEXT CHAPTER</span><h2>Let’s plan something worth remembering.</h2><p>Share your dates, departure city and budget. Our team will help you explore suitable options.</p></div><EnquiryButton holidayType={page.kind} enquiryContext={page.kind} className="service-primary">Start planning <ArrowRight size={17}/></EnquiryButton></section>
  </div>
}

export function HotelsPage() {
  return <div className="service-page hotels-page"><section className="service-hero hotel-hero"><div className="service-hero-copy"><span className="service-eyebrow">HOTEL & RESORT RESERVATIONS</span><h1>Find a stay that feels right.</h1><p>From easy family stays to a special resort escape, we’ll help you compare accommodation options by destination, room type, meal plan and budget.</p><div className="service-actions"><a className="service-primary" href="#hotel-enquiry">Explore hotel options <ArrowRight size={17}/></a><a className="service-secondary" href={wa('Hello JustTravel360, please help me with a hotel reservation enquiry.')} target="_blank" rel="noopener noreferrer">WhatsApp our team</a></div></div><div className="service-hero-image" role="img" aria-label="A welcoming resort with a view of the coast" /></section><section className="service-section hotel-features"><div><Hotel/><h2>Choose the details that matter.</h2><p>Tell us where you’re going and what a comfortable stay means to you.</p></div><ul className="service-checklist"><li><Check size={18}/>Room categories and occupancy</li><li><Check size={18}/>Meal plans and facilities</li><li><Check size={18}/>Location, comfort and value</li><li><Check size={18}/>Clear inclusions and exclusions</li></ul></section><ServiceFaq items={[["Can you confirm room availability and rates?", "Our team checks options for your selected dates. Availability and rates are not guaranteed until the provider confirms the booking."], ["Can I request a meal plan or room type?", "Yes. Include your room, occupancy and meal preferences in the enquiry. Options depend on the hotel and selected dates."], ["Are hotel inclusions and cancellation terms provided?", "Ask for inclusions, exclusions, payment terms and cancellation conditions in writing before confirming a reservation."]]}/><section className="service-hotel-form" id="hotel-enquiry"><HotelEnquiryForm/></section></div>
}

export function PackagesPage() {
  return <div className="service-page"><section className="service-hero package-hero"><div className="service-hero-copy"><span className="service-eyebrow">HOLIDAY PACKAGES</span><h1>More than a destination. A journey made for you.</h1><p>Explore domestic and international trip ideas, then ask us to tailor the route, duration and stay to your preferences. Pricing and availability are confirmed individually.</p><div className="service-actions"><Link className="service-primary" href="/trips">Browse trip ideas <ArrowRight size={17}/></Link><EnquiryButton enquiryContext="holiday package" className="service-secondary">Get a tailored plan</EnquiryButton></div></div><div className="service-hero-image" role="img" aria-label="A scenic travel destination" /></section><section className="service-section"><div className="service-section-heading"><div><span className="service-eyebrow">FIND YOUR KIND OF TRIP</span><h2>Start with what matters to you.</h2></div></div><div className="service-category-grid">{[['Domestic holidays','Explore journeys across India','/trips?region=India'],['International holidays','Discover experiences beyond India','/trips?region=International'],['Family holidays','Plan a trip for every generation','/family-holidays'],['Honeymoon escapes','Make the beginning unforgettable','/honeymoon-holidays']].map(([title, description, href])=><Link href={href} className="service-category" key={title}><span>{title}</span><p>{description}</p><ArrowRight size={19}/></Link>)}</div></section></div>
}

export function DeparturesPage({ trips }: { trips: DepartureTrip[] }) {
  return <div className="service-page departures-page">
    <section className="service-hero departure-hero">
      <div className="service-hero-copy">
        <span className="service-eyebrow">FIXED DEPARTURE GROUP TOURS</span>
        <h1>Better journeys happen together.</h1>
        <p>Discover routes made for sharing. Explore our sample journeys, then talk with a travel specialist about group dates and availability.</p>
        <div className="departure-hero-actions">
          <a href="#departure-journeys" className="departure-hero-primary">Explore journeys <ArrowRight size={17} aria-hidden="true"/></a>
          <EnquiryButton holidayType="Fixed Departure" enquiryContext="a fixed departure group tour" className="departure-hero-secondary">Ask about group dates</EnquiryButton>
        </div>
        <div className="departure-hero-caption"><MapPin size={16} aria-hidden="true"/><span>India and beyond, planned around travelling together.</span></div>
      </div>
      <div className="service-hero-image departure-hero-image" role="img" aria-label="A small group of travellers walking together in the Himalayas" />
      <div className="departure-hero-stamp"><span>CURATED ROUTES</span><span>SHARED EXPERIENCES</span></div>
    </section>
    <DepartureExplorer trips={trips}/>
    <section className="service-section departure-notice">
      <div className="departure-notice-copy"><span className="service-eyebrow">TRAVEL WITH CLARITY</span><h2>Good group journeys start with good details.</h2><p>Before you book, our team will confirm the departure date, itinerary, duration, price, inclusions, exclusions and cancellation terms for your selected trip.</p></div>
      <ul className="service-checklist"><li><Check size={18}/>Ask about current group schedules</li><li><Check size={18}/>Review the itinerary and trip duration</li><li><Check size={18}/>Confirm prices and what is included</li><li><Check size={18}/>Get booking help from a travel specialist</li></ul>
    </section>
    <ServiceFaq items={[["What details are provided before booking?", "For a confirmed tour, ask for the departure date, itinerary, duration, starting price, inclusions, exclusions, cancellation conditions and payment schedule in writing."], ["Can I enquire for several travellers?", "Yes. Share the selected journey, preferred dates, traveller count and contact details so the team can respond with current options."], ["Are any departure dates or prices confirmed?", "No group departure dates are currently published here. Contact the team for current planning updates; availability and prices must be confirmed before booking."]]}/>
  </div>
}

export function FlightsVisaPage() {
  return <div className="service-page flights-page"><section className="service-hero flight-hero"><div className="service-hero-copy"><span className="service-eyebrow">FLIGHTS & VISA ASSISTANCE</span><h1>Travel arrangements, with a human to help.</h1><p>Get assistance with domestic and international flight enquiries, visa documentation guidance and passport appointment information.</p><div className="service-actions"><EnquiryButton enquiryContext="flights and visa assistance" className="service-primary">Ask for assistance <ArrowRight size={17}/></EnquiryButton><a className="service-secondary" href={wa('Hello JustTravel360, I need help with flights or visa information.')} target="_blank" rel="noopener noreferrer">WhatsApp our team</a></div></div><div className="service-hero-image" role="img" aria-label="Aircraft flying above the clouds" /></section><section className="service-section service-category-grid"><article className="service-category"><Plane/><h2>Flight enquiries</h2><p>Share your route, preferred dates and traveller details so our team can assist with suitable flight options.</p></article><article className="service-category"><Heart/><h2>Visa guidance</h2><p>Get help understanding document requirements and application steps. Visa decisions are made by the relevant authorities; approval cannot be guaranteed.</p></article><article className="service-category"><Users/><h2>Travel documents</h2><p>Ask for general passport appointment guidance and a checklist of information to prepare before your journey.</p></article></section><section className="service-bottom-cta"><div><span className="service-eyebrow">HERE TO HELP</span><h2>Tell us what you need to arrange.</h2></div><EnquiryButton enquiryContext="flight or visa assistance" className="service-primary">Contact our team <ArrowRight size={17}/></EnquiryButton></section></div>
}
