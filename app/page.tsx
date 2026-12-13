import Link from 'next/link'
import { ArrowRight, Compass, HeartHandshake, Mountain, Sparkles, UsersRound, WalletCards } from 'lucide-react'
import { Header, Footer } from '@/components/site-shell'
import { TripFinder } from '@/components/trip-finder'
import { TripGrid } from '@/components/trips'
import { TravelHero } from '@/components/travel-hero'
import { ThailandOffer } from '@/components/thailand-offer'
import { InstagramFeature } from '@/components/instagram-feature'
import { TravelEditorial } from '@/components/travel-editorial'
import { getTrips } from '@/lib/cms'

const vibes = [
  ['For your people', 'Mountain escapes', '/kashmir.png', 'Mountains'],
  ['For the sunshine', 'Island life', '/andaman-islands.png', 'Beach'],
  ['For the thrill', 'Adventure seekers', '/spiti.png', 'Adventure'],
  ['For the curious', 'Culture & discovery', '/india-culture.png', 'Culture'],
]
const benefits = [ [Compass,'Experiences over itineraries','More than places to tick off a list.'],[Sparkles,'Thoughtfully curated','The little details make the journey.'],[HeartHandshake,'Real human assistance','Because travel is better with people.'],[UsersRound,'Find your people','Good company makes great memories.'],[WalletCards,'Clearer booking','Know what you are paying for.'],[Mountain,'Travel with perspective','Come home with a story to tell.'] ]
const faqs = [ ['How does the ₹4,999 advance work?','For eligible trips, ₹4,999 per traveller is an advance towards the total package price, not an additional charge. Eligibility, payment schedules and terms will be provided for each trip.'],['Are the trips and prices shown bookable?','The journeys shown are examples for inspiration. Dates, prices, availability and inclusions must be confirmed before booking.'],['Can I travel solo on a group trip?','Group trips can be a wonderful way to meet other travellers. Group size and eligibility will be shared when a departure is available.'],['What are the cancellation terms?','Cancellation and refund conditions depend on the specific trip. Review the applicable terms before making a payment.'] ]

export default async function Home() {
  const trips = await getTrips()
  return <><Header overlay/><main>
    <TravelHero/><TripFinder/>
    <section className="section wrap vibes-section"><div className="section-heading"><div><span className="eyebrow">TRAVEL YOUR WAY</span><h2>Pick your vibe.<br/><span>Find your kind of adventure.</span></h2></div><p>Some trips change your scenery.<br/>The best ones change your story.</p></div><div className="vibe-grid">{vibes.map(([eyebrow,title,image,style])=><Link href={`/trips?style=${encodeURIComponent(style)}`} className="vibe-card" style={{backgroundImage:`url(${image})`}} key={title}><div><span>{eyebrow}</span><h3>{title}</h3><p>Explore the experience <ArrowRight size={15}/></p></div></Link>)}</div><Link href="/experiences" className="text-link">Explore all experiences <ArrowRight size={16}/></Link></section>
    <section className="section featured"><div className="wrap"><div className="section-heading"><div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>Handpicked for<br/><span>your next story.</span></h2></div><div><p>Big adventures, little moments, and everything in between.</p><Link href="/trips" className="text-link">View all trips <ArrowRight size={16}/></Link></div></div><p className="sample-notice">Explore sample itineraries. Prices, inclusions and availability are confirmed with our travel team.</p><TripGrid trips={trips}/></div></section>
    <ThailandOffer/>
    <section className="together-section"><div className="wrap together-inner"><div><span className="eyebrow light">BETTER TOGETHER</span><h2>Good places.<br/><em>Even better people.</em></h2><p>Come for the adventure. Stay for the stories you share along the way.</p><Link href="/departures" className="btn btn-light">Explore group departures <ArrowRight size={17}/></Link><small>Departure dates and availability are yet to be confirmed.</small></div><div className="together-image" role="img" aria-label="A mountain landscape ready to explore"/></div></section>
    <section className="difference-section"><div className="wrap"><div className="section-heading difference-heading"><div><span className="eyebrow">THE JUSTTRAVEL360 DIFFERENCE</span><h2>Travel beyond<br/><span>the ordinary.</span></h2></div><p>Made for the curious, the restless,<br/>and the stories yet to be told.</p></div><div className="benefit-grid">{benefits.map(([Icon,title,description])=>{const I=Icon as typeof Compass;return <article className="benefit-card" key={title as string}><div className="benefit-icon"><I size={24} strokeWidth={1.6}/></div><div><h3>{title as string}</h3><p>{description as string}</p></div></article>})}</div></div></section>
    <section className="journey-process section wrap"><div><span className="eyebrow">FROM DAYDREAM TO DEPARTURE</span><h2>A little planning.<br/><span>A lot of living.</span></h2></div><div className="journey-process-steps"><div><strong>Discover</strong><p>Find the journey that feels like you.</p></div><div><strong>Make it yours</strong><p>Share your dates and ideas with our team.</p></div><div><strong>Go together</strong><p>Confirm the details and make room for the moments.</p></div></div></section>
    <TravelEditorial/>
    <section className="voices-feature"><div className="wrap voices-layout"><div className="voices-photo" role="img" aria-label="A mountain landscape at the edge of a journey"><span>MADE FOR STORIES<br/>WORTH SHARING</span></div><div className="voices-content"><span className="eyebrow">TRAVELLER STORIES</span><h2>The best journeys are<br/><span>the ones we share.</span></h2><p>Real traveller experiences will appear here once they have been shared and approved.</p><Link href="/stories" className="voices-link">Explore travel stories <span><ArrowRight size={19}/></span></Link></div></div></section>
    <section className="faq-feature" id="faq"><div className="wrap faq-section"><div className="faq-intro"><span className="eyebrow">BEFORE YOU GO</span><h2>Good questions.<br/><span>Great trips.</span></h2><p>A little clarity for the road ahead.</p><Link href="/contact" className="text-link">Need more help? <ArrowRight size={16}/></Link></div><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></div></section>
    <section className="final-cta"><div className="wrap"><span className="eyebrow light">THE WORLD IS WAITING</span><h2>Your next story<br/>is waiting.</h2><p>The world is too beautiful to experience only through a screen.</p><Link href="/trips" className="btn btn-light">Explore trips <ArrowRight size={17}/></Link></div></section>
    <InstagramFeature/>
  </main><Footer/></>
}
