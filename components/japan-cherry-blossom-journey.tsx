import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Hotel,
  MapPin,
  MessageCircle,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  TicketCheck,
  TrainFront,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { JapanDeparturePicker } from '@/components/japan-departure-picker'
import { getUpcomingDepartures } from '@/lib/cms'
import type { getTrips } from '@/lib/cms'
import { bookingHref } from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr } from '@/lib/booking-format'

export const JAPAN_CHERRY_BLOSSOM_7N_SLUG = 'japan-cherry-blossom-7n-mumbai'

type Trip = Awaited<ReturnType<typeof getTrips>>[number]

const PACKAGE_PRICE_FALLBACK = 251800
const IMAGE_ROOT = '/japan-cherry-blossom-7n'

const facts = [
  { icon: Plane, label: 'Air India', value: 'Ex-Mumbai via Delhi' },
  { icon: Hotel, label: '7 nights', value: '4-star Osaka & Tokyo' },
  { icon: UtensilsCrossed, label: 'All meals', value: 'Breakfast, lunch & dinner' },
  { icon: TrainFront, label: 'Shinkansen', value: 'Osaka to Tokyo' },
  { icon: TicketCheck, label: 'Sightseeing', value: '5 tours & tickets included' },
]

const routeStops = [
  { city: 'Mumbai', code: 'BOM', detail: 'Depart 06 Mar · AI 2588 + AI 360', icon: Plane },
  { city: 'Osaka', code: 'KIX', detail: '4 nights · Kyoto, Nara & Osaka', icon: MapPin },
  { city: 'Tokyo', code: 'HND', detail: '3 nights · Mt Fuji, Hakone & Tokyo', icon: Building2 },
  { city: 'Mumbai', code: 'BOM', detail: 'Return 14 Mar · AI 357 + AI 2981', icon: Plane },
]

const flights = [
  {
    direction: 'Onward',
    date: '06 Mar 2027',
    note: 'Arrives in Osaka on the morning of 07 Mar',
    layover: 'Delhi (DEL) · 5 hr 00 min',
    segments: [
      { fromCode: 'BOM', toCode: 'DEL', fromCity: 'Mumbai', toCity: 'Delhi', depart: '15:30', arrive: '17:50', departTz: 'India Time', arriveTz: 'India Time', flight: 'AI 2588', meta: 'Domestic · 06 Mar' },
      { fromCode: 'DEL', toCode: 'KIX', fromCity: 'Delhi', toCity: 'Osaka', depart: '22:50', arrive: '09:50', departTz: 'India Time', arriveTz: 'Japan Time', flight: 'AI 360', meta: '06 Mar · arrives next day' },
    ],
  },
  {
    direction: 'Return',
    date: '14 Mar 2027',
    note: 'Leaves Tokyo Haneda after breakfast on day 8',
    layover: 'Delhi (DEL) · 4 hr 05 min',
    segments: [
      { fromCode: 'HND', toCode: 'DEL', fromCity: 'Tokyo', toCity: 'Delhi', depart: '10:30', arrive: '16:55', departTz: 'Japan Time', arriveTz: 'India Time', flight: 'AI 357', meta: '14 Mar' },
      { fromCode: 'DEL', toCode: 'BOM', fromCity: 'Delhi', toCity: 'Mumbai', depart: '21:00', arrive: '23:10', departTz: 'India Time', arriveTz: 'India Time', flight: 'AI 2981', meta: 'Domestic · 14 Mar' },
    ],
  },
]

const flightReasons = ['Connect via Delhi', 'Air India both ways', 'Land at Osaka (KIX)', 'Fly home from Tokyo (HND) — no backtracking']

const hotels = [
  {
    city: 'Osaka',
    nights: '4 Nights',
    name: 'RIHGA Royal Hotel Osaka',
    rating: '4 Star',
    room: 'Cosy Room',
    meal: 'Breakfast included',
    image: `${IMAGE_ROOT}/osaka-castle.jpg`,
    alt: 'Osaka Castle rising above its stone walls and wooded park',
  },
  {
    city: 'Tokyo',
    nights: '3 Nights',
    name: 'Mercure Tokyo Haneda',
    rating: '4 Star',
    room: 'Superior Room',
    meal: 'Breakfast included',
    image: `${IMAGE_ROOT}/shibuya-tokyo.jpg`,
    alt: 'Aerial view of Shibuya Crossing and its illuminated billboards at night in Tokyo',
  },
]

const sightseeing = [
  {
    title: 'Kyoto Full-Day Tour',
    tag: 'SIC · Day 2',
    image: `${IMAGE_ROOT}/kiyomizu-dera.jpg`,
    alt: 'Kiyomizu-dera Temple and its wooden veranda overlooking the green hills of Kyoto',
    description: "Explore the cultural heart of Japan — Arashiyama Bamboo Grove, Kinkaku-ji (Golden Pavilion), Fushimi Inari Taisha Shrine, Kiyomizu-dera Temple and the traditional Gion District.",
    highlights: ['Arashiyama Bamboo Grove', 'Kinkaku-ji & Fushimi Inari', 'Gion District'],
  },
  {
    title: 'Nara & Osaka City Tour',
    tag: 'SIC · Day 3',
    image: `${IMAGE_ROOT}/dotonbori-osaka.jpg`,
    alt: 'The canal, bridge and neon signboards of Dotonbori in Osaka at night',
    description: "Travel to Japan's first permanent capital, Nara, for Nara Park and Todai-ji Temple. Later, return to Osaka for the Umeda Sky Building and the Dotonbori Entertainment District.",
    highlights: ['Nara Park & Todai-ji', 'Umeda Sky Building', 'Dotonbori'],
  },
  {
    title: 'Mount Fuji & Hakone Excursion',
    tag: 'SIC · Day 6',
    image: `${IMAGE_ROOT}/hakone-lake-ashi.jpg`,
    alt: 'Lake Ashi in Moto-Hakone, with forested hills and boats along the lake shore',
    description: 'A full-day scenic excursion to Mount Fuji and Hakone — Mount Fuji 5th Station (weather permitting), Lake Ashi Pirate Cruise, Hakone Ropeway, Owakudani Volcanic Valley and Gotemba Premium Outlets.',
    highlights: ['Mount Fuji 5th Station', 'Lake Ashi Pirate Cruise', 'Hakone Ropeway & Owakudani'],
  },
  {
    title: 'Tokyo City Tour & Skytree',
    tag: 'SIC · Day 7',
    image: `${IMAGE_ROOT}/sensoji-tokyo.jpg`,
    alt: 'The main hall of Senso-ji Temple in Asakusa, Tokyo, on a clear day',
    description: 'A comprehensive Tokyo city tour — Asakusa District, Senso-ji Temple, Nakamise Shopping Street, Tokyo Skytree (ticket included), Shibuya Crossing, and Harajuku & Takeshita Street.',
    highlights: ['Asakusa & Senso-ji', 'Tokyo Skytree ticket included', 'Shibuya & Harajuku'],
  },
]

const days = [
  {
    title: 'Arrival in Osaka (KIX)',
    summary: "Welcome to Japan! Meet and greet with our local representative at Osaka Airport, then a SIC transfer to your Osaka hotel with lunch on the way. The rest of the day is at leisure — explore nearby, try local cuisine or simply relax. Toward evening, you'll be dropped at a local shopping spot.",
    highlights: ['Meet & greet at Osaka (KIX)', 'SIC transfer with lunch en route', 'Evening shopping drop'],
    stay: 'Osaka',
    meals: 'Lunch · Dinner',
  },
  {
    title: 'Kyoto Cultural Highlights',
    summary: 'After breakfast, a full-day excursion to Kyoto (SIC) explores the cultural heart of Japan. Visit Arashiyama Bamboo Grove, Kinkaku-ji (Golden Pavilion), Fushimi Inari Taisha Shrine, Kiyomizu-dera Temple and the traditional Gion District before returning to Osaka.',
    highlights: ['Arashiyama Bamboo Grove', 'Kinkaku-ji & Kiyomizu-dera', 'Fushimi Inari Taisha & Gion'],
    stay: 'Osaka',
    meals: 'Breakfast · Lunch · Dinner',
  },
  {
    title: 'Nara & Osaka City Experience',
    summary: "Travel to Nara (SIC), Japan's first permanent capital, for Nara Park and Todai-ji Temple. Later, return to Osaka for a city tour featuring the Umeda Sky Building and the Dotonbori Entertainment District — a perfect blend of historical charm and modern city life.",
    highlights: ['Nara Park & Todai-ji Temple', 'Umeda Sky Building', 'Dotonbori Entertainment District'],
    stay: 'Osaka',
    meals: 'Breakfast · Lunch · Dinner',
  },
  {
    title: 'Leisure Day in Osaka',
    summary: 'Enjoy a full day at leisure. Explore Osaka independently or visit attractions such as Osaka Castle, Universal Studios Japan or Shinsaibashi Shopping Street. The day is yours to enjoy at your own pace.',
    highlights: ['Osaka Castle', 'Universal Studios Japan', 'Shinsaibashi Shopping Street'],
    stay: 'Osaka',
    meals: 'Breakfast · Dinner',
  },
  {
    title: 'Osaka to Tokyo by Shinkansen',
    summary: "After breakfast, SIC transfer to the railway station and board Japan's world-renowned Shinkansen bullet train to Tokyo. On arrival, enjoy an exciting city experience including the Ginza Shopping District and your first glimpse of Tokyo's vibrant urban energy.",
    highlights: ['Shinkansen bullet train ride', 'Ginza Shopping District', 'First evening in Tokyo'],
    stay: 'Tokyo',
    meals: 'Breakfast · Lunch · Dinner',
  },
  {
    title: 'Mount Fuji & Hakone Excursion',
    summary: "After breakfast, embark on a full-day scenic excursion (SIC) to the Mount Fuji and Hakone region. Highlights include Mount Fuji 5th Station (weather permitting), Lake Ashi Pirate Cruise, Hakone Ropeway, Owakudani Volcanic Valley and Gotemba Premium Outlets.",
    highlights: ['Mount Fuji 5th Station', 'Lake Ashi Pirate Cruise', 'Hakone Ropeway & Owakudani'],
    stay: 'Tokyo',
    meals: 'Breakfast · Lunch · Dinner',
  },
  {
    title: 'Tokyo City Tour',
    summary: "After breakfast, a comprehensive Tokyo city tour (SIC) takes in Asakusa District, Senso-ji Temple, Nakamise Shopping Street, Tokyo Skytree (ticket included), Shibuya Crossing, and Harajuku & Takeshita Street. Discover Tokyo's contrast between ancient traditions and futuristic innovation.",
    highlights: ['Asakusa & Senso-ji Temple', 'Tokyo Skytree ticket included', 'Shibuya Crossing & Harajuku'],
    stay: 'Tokyo',
    meals: 'Breakfast · Lunch · Dinner',
  },
  {
    title: 'Departure',
    summary: "After breakfast, check out from the hotel and transfer to Tokyo Haneda airport (SIC) for your onward journey with Air India via Delhi. Depart with unforgettable memories of Japan's culture, landscapes, cuisine and hospitality.",
    highlights: ['Breakfast at the hotel', 'SIC transfer to Tokyo Haneda (HND)', 'Air India via Delhi to Mumbai'],
    stay: 'Homeward',
    meals: 'Breakfast',
  },
]

const inclusions = [
  'Air India flights ex-Mumbai via Delhi (round trip)',
  '4N Osaka — RIHGA Royal Hotel Osaka (4 Star)',
  '3N Tokyo — Mercure Tokyo Haneda (4 Star)',
  'All meals included',
  '5 Indian lunches during sightseeing tours',
  '7 Indian dinners',
  'Airport & railway station transfers (SIC)',
  'Osaka–Tokyo Shinkansen (bullet train)',
  'Sightseeing & entry tickets as per itinerary (SIC)',
  'Tokyo Skytree ticket',
  'Lake Ashi Pirate Cruise',
  'Daily 1 water bottle',
  'All applicable taxes',
]

const exclusions = [
  'Japan visa fees',
  'Travel insurance',
  'Personal expenses (laundry, tips, shopping, minibar, etc.)',
  'Meals not mentioned in the itinerary',
  'Any service not explicitly mentioned under inclusions',
]

const paymentSteps = [
  { percent: '10%', when: 'At the time of booking' },
  { percent: '20%', when: '90 days prior to departure' },
  { percent: '30%', when: '60 days prior to departure' },
  { percent: '40%', when: '30 days prior to departure' },
  { percent: '100%', when: 'Payment at D-30' },
]

const cancellationTerms = [
  { percent: 'Non-refundable', detail: 'The booking amount once paid is non-refundable' },
  { percent: '60%', detail: 'Chargeable if cancelled between 31–60 days before travel' },
  { percent: '100%', detail: 'Chargeable if cancelled within 30 days of travel' },
]

const photoCredits = [
  { label: 'Chureito Pagoda & Mount Fuji by Reggie Pen', license: 'CC BY 2.0', href: 'https://creativecommons.org/licenses/by/2.0/' },
  { label: 'Fushimi Inari by Basile Morin', license: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { label: 'Kinkaku-ji by Nacaru', license: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { label: 'Kiyomizu-dera by Jordy Meow', license: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  { label: 'Lake Ashi by 663highland', license: 'CC BY-SA 4.0', href: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  { label: 'Dotonbori by Type specimen', license: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  { label: 'Shibuya Crossing by David Kernan', license: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
  { label: 'Senso-ji by Akonnchiroll', license: 'CC0', href: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { label: 'Osaka Castle by 663highland', license: 'CC BY 2.5', href: 'https://creativecommons.org/licenses/by/2.5/' },
]

function formatDeparture(date: string) {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00`))
}

export async function JapanCherryBlossomJourney({ trip }: { trip: Trip }) {
  const departures = (await getUpcomingDepartures())
    .filter(({ data }) => data.tripSlug === trip.slug)
    .map(({ slug, data }) => ({ slug, date: data.departureDate, price: data.pricePerPerson, seatsAvailable: data.seatsAvailable ?? null }))
  const openDeparture = departures.find((departure) => departure.seatsAvailable !== 0)
  const firstOpenHref = openDeparture ? bookingHref({ departureSlug: openDeparture.slug }) : `/contact?interest=fixed-departures&destination=${encodeURIComponent('Japan')}`
  const packagePrice = trip.data.price ?? PACKAGE_PRICE_FALLBACK
  const totalForTwo = packagePrice * 2
  const reserveLabel = `Reserve with ${formatInr(BOOKING_ADVANCE_AMOUNT)}`
  const whatsapp = `https://wa.me/918108801090?text=${encodeURIComponent(`Hello JustTravel360, I would like to enquire about the ${trip.data.title} (Ex-Mumbai).`)}`

  return <article className="jj-page">
    <section className="jj-hero" aria-labelledby="jj-hero-title">
      <Image src={`${IMAGE_ROOT}/hero-chureito.jpg`} alt="Chureito Pagoda, Mount Fuji and full-bloom cherry blossoms in spring" fill priority sizes="100vw" className="jj-hero-image"/>
      <div className="jj-hero-shade" aria-hidden="true"/>
      <div className="wrap jj-hero-inner">
        <Link href="/trips" className="jj-back"><ArrowLeft size={15} aria-hidden="true"/> ALL JOURNEYS</Link>
        <div className="jj-hero-grid">
          <div className="jj-hero-copy">
            <span className="jj-hero-eyebrow"><Sparkles size={15} aria-hidden="true"/> NEW FOR 2027 · EX-MUMBAI · CHERRY BLOSSOM SEASON</span>
            <h1 id="jj-hero-title">{trip.data.title}</h1>
            <p>A cherry-blossom season journey from Mumbai — four nights in Osaka, three in Tokyo, with Kyoto and Nara day trips, Mount Fuji and Hakone, a Shinkansen ride, all meals and 4-star stays.</p>
            <div className="jj-hero-chips">
              <span><MapPin size={15} aria-hidden="true"/> 4N Osaka · 3N Tokyo</span>
              <span><Plane size={15} aria-hidden="true"/> Air India via Delhi</span>
              <span><TrainFront size={15} aria-hidden="true"/> Shinkansen included</span>
              <span><UtensilsCrossed size={15} aria-hidden="true"/> All meals included</span>
            </div>
          </div>
          <aside className="jj-hero-card" aria-label="Package price and booking">
            <span className="eyebrow">2027 DEPARTURES</span>
            <div className="jj-hero-price"><strong>{formatInr(packagePrice)}</strong><span>per person</span></div>
            <p className="jj-hero-total">2 adults: <strong>{formatInr(totalForTwo)}</strong> incl. GST</p>
            <Link href={firstOpenHref} className="jj-cta jj-cta-gold">{reserveLabel} <ArrowRight size={16} aria-hidden="true"/></Link>
            <a href="#departures" className="jj-hero-card-link"><CalendarDays size={15} aria-hidden="true"/> See all {departures.length || 22} departures</a>
            {openDeparture && <p className="jj-hero-next">Next departure: <strong>{formatDeparture(openDeparture.date)}</strong>{typeof openDeparture.seatsAvailable === 'number' ? ` · ${openDeparture.seatsAvailable} seats left` : ''}</p>}
          </aside>
        </div>
      </div>
    </section>

    <div className="jj-factbar" aria-label="Package at a glance">
      <div className="wrap jj-factbar-inner">
        {facts.map(({ icon: Icon, label, value }) => <div className="jj-fact" key={label}>
          <span className="jj-fact-icon"><Icon size={18} aria-hidden="true"/></span>
          <div><strong>{label}</strong><span>{value}</span></div>
        </div>)}
      </div>
    </div>

    <section className="jj-section wrap jj-route" aria-labelledby="jj-route-title">
      <div className="jj-section-head">
        <div>
          <span className="eyebrow">ONE SEAMLESS ROUTE</span>
          <h2 id="jj-route-title">Mumbai to Osaka. <em>Tokyo to Mumbai.</em></h2>
        </div>
        <p>Fly into Osaka (KIX) and home from Tokyo (HND), with one Shinkansen ride between the two cities — no backtracking, no repeated transfers.</p>
      </div>
      <ol className="jj-route-track">
        {routeStops.map(({ city, code, detail, icon: Icon }, index) => <li className="jj-route-stop" key={`${city}-${index}`}>
          <span className="jj-route-icon"><Icon size={18} aria-hidden="true"/></span>
          <strong>{city} <small>{code}</small></strong>
          <span>{detail}</span>
        </li>)}
      </ol>
    </section>

    <section className="jj-section jj-surface" aria-labelledby="jj-flights-title">
      <div className="wrap">
        <div className="jj-section-head">
          <div>
            <span className="eyebrow">FLIGHT DETAILS — AIR INDIA</span>
            <h2 id="jj-flights-title">Both ways, <em>with Air India.</em></h2>
          </div>
          <p>Round-trip Air India flights ex-Mumbai via Delhi. Domestic connections, international sectors and layover timings are shown for the 6 March 2027 departure.</p>
        </div>
        <div className="jj-flight-grid">
          {flights.map((leg) => <article className="jj-flight-card" key={leg.direction}>
            <div className="jj-flight-head">
              <div><span className="eyebrow">AIR INDIA · {leg.direction.toUpperCase()}</span><h3>{leg.direction} · {leg.date}</h3></div>
              <span className="jj-flight-badge"><Plane size={15} aria-hidden="true"/> {leg.direction === 'Onward' ? 'BOM → KIX' : 'HND → BOM'}</span>
            </div>
            <div className="jj-flight-body">
              {leg.segments.map((segment, index) => <div key={`${segment.flight}-${index}`}>
                {index > 0 && <div className="jj-layover"><Clock3 size={15} aria-hidden="true"/><span>Layover · {leg.layover}</span></div>}
                <div className="jj-segment">
                  <div className="jj-segment-times">
                    <strong>{segment.depart}</strong>
                    <span>{segment.arrive}</span>
                    <small>{segment.departTz} → {segment.arriveTz}</small>
                  </div>
                  <div className="jj-segment-rail" aria-hidden="true"><i/><b/><i/></div>
                  <div className="jj-segment-info">
                    <strong>{segment.fromCity} ({segment.fromCode}) → {segment.toCity} ({segment.toCode})</strong>
                    <span>{segment.flight}</span>
                    <small>{segment.meta}</small>
                  </div>
                </div>
              </div>)}
            </div>
            <p className="jj-flight-note">{leg.note}</p>
          </article>)}
        </div>
        <div className="jj-why-row">
          <span className="eyebrow">WHY THESE FLIGHTS</span>
          <ul>{flightReasons.map((reason) => <li key={reason}><Check size={15} aria-hidden="true"/> {reason}</li>)}</ul>
        </div>
      </div>
    </section>

    <section className="jj-section wrap" aria-labelledby="jj-hotels-title">
      <div className="jj-section-head">
        <div>
          <span className="eyebrow">HOTELS & MEAL PLAN</span>
          <h2 id="jj-hotels-title">Settle into <em>both cities.</em></h2>
        </div>
        <p>Four-star comfort in Osaka for four nights, then Tokyo for three — both with daily breakfast and rooms already included in your package.</p>
      </div>
      <div className="jj-hotel-grid">
        {hotels.map((hotel) => <article className="jj-hotel-card" key={hotel.city}>
          <Image src={hotel.image} alt={hotel.alt} fill sizes="(max-width: 800px) 100vw, 50vw" className="jj-hotel-image"/>
          <div className="jj-hotel-shade" aria-hidden="true"/>
          <div className="jj-hotel-copy">
            <span className="jj-hotel-nights">{hotel.nights}</span>
            <span className="jj-hotel-city">{hotel.city}</span>
            <h3>{hotel.name}</h3>
            <div className="jj-hotel-tags">
              <span><Star size={13} aria-hidden="true"/> {hotel.rating}</span>
              <span>{hotel.room}</span>
              <span>{hotel.meal}</span>
            </div>
          </div>
        </article>)}
      </div>
      <div className="jj-meal-bar">
        <span className="jj-meal-icon"><UtensilsCrossed size={19} aria-hidden="true"/></span>
        <div><strong>All meals included.</strong><span>Daily breakfast · 5 Indian lunches during sightseeing tours · 7 Indian dinners</span></div>
      </div>
    </section>

    <section className="jj-section jj-surface" aria-labelledby="jj-sights-title">
      <div className="wrap">
        <div className="jj-section-head">
          <div>
            <span className="eyebrow">SIGHTSEEING INCLUDED</span>
            <h2 id="jj-sights-title">Temples, mountains <em>and city lights.</em></h2>
          </div>
          <p>Temples and shrines, a bullet train ride and entry tickets included. All tours are on a shared coach basis (SIC), with transfers from your hotel.</p>
        </div>
        <div className="jj-sight-grid">
          {sightseeing.map((item) => <article className="jj-sight-card" key={item.title}>
            <div className="jj-sight-media">
              <Image src={item.image} alt={item.alt} fill sizes="(max-width: 800px) 100vw, 50vw" className="jj-sight-image"/>
              <span>{item.tag}</span>
            </div>
            <div className="jj-sight-copy">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <ul>{item.highlights.map((highlight) => <li key={highlight}><Check size={14} aria-hidden="true"/> {highlight}</li>)}</ul>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="jj-section wrap" aria-labelledby="jj-itinerary-title">
      <div className="jj-section-head">
        <div>
          <span className="eyebrow">YOUR ADVENTURE, DAY BY DAY</span>
          <h2 id="jj-itinerary-title">Eight days, <em>two cities.</em></h2>
        </div>
        <p>Every day is planned for you, with the right balance of guided sightseeing and free time to explore at your own pace.</p>
      </div>
      <ol className="jj-timeline">
        {days.map((day, index) => <li className="jj-day" key={day.title}>
          <div className="jj-day-marker" aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span></div>
          <details className="jj-day-card" open={index === 0}>
            <summary>
              <span className="jj-day-title"><span className="jj-day-label">DAY {index + 1}</span><strong>{day.title}</strong></span>
              <span className="jj-day-toggle"><ChevronDown size={20} aria-hidden="true"/></span>
            </summary>
            <div className="jj-day-body">
              <p>{day.summary}</p>
              <ul className="jj-day-highlights">{day.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
              <div className="jj-day-meta">
                <span><Hotel size={15} aria-hidden="true"/> Overnight: {day.stay}</span>
                <span><UtensilsCrossed size={15} aria-hidden="true"/> Meals: {day.meals}</span>
              </div>
            </div>
          </details>
        </li>)}
      </ol>
    </section>

    <JapanDeparturePicker departures={departures}/>

    <section className="jj-section jj-surface" aria-labelledby="jj-inclusions-title">
      <div className="wrap">
        <div className="jj-section-head">
          <div>
            <span className="eyebrow">THE FINER DETAILS</span>
            <h2 id="jj-inclusions-title">What&apos;s included, <em>and what&apos;s not.</em></h2>
          </div>
          <p>Flights, stays, meals, transfers and sightseeing are already part of your package. Visa fees, insurance and personal expenses are not included.</p>
        </div>
        <div className="jj-io-grid">
          <div className="jj-io-card jj-io-included">
            <h3><span><Check size={17} aria-hidden="true"/></span> Inclusions</h3>
            <ul>{inclusions.map((item) => <li key={item}><Check size={15} aria-hidden="true"/> {item}</li>)}</ul>
          </div>
          <div className="jj-io-card jj-io-excluded">
            <h3><span><X size={17} aria-hidden="true"/></span> Exclusions</h3>
            <ul>{exclusions.map((item) => <li key={item}><X size={15} aria-hidden="true"/> {item}</li>)}</ul>
          </div>
        </div>
        <div className="jj-policy-grid">
          <div className="jj-policy-card">
            <span className="eyebrow">PAYMENT POLICY</span>
            <h3>Pay in instalments</h3>
            <ol className="jj-payment-steps">{paymentSteps.map((step) => <li key={step.percent}><strong>{step.percent}</strong><span>{step.when}</span></li>)}</ol>
          </div>
          <div className="jj-policy-card">
            <span className="eyebrow">CANCELLATION POLICY</span>
            <h3>Please plan with care</h3>
            <ul className="jj-policy-list">{cancellationTerms.map((term) => <li key={term.percent}><strong>{term.percent}</strong><span>{term.detail}</span></li>)}</ul>
          </div>
        </div>
        <p className="jj-policy-note"><ShieldCheck size={16} aria-hidden="true"/> The online reservation collects {formatInr(BOOKING_ADVANCE_AMOUNT)} today to hold your seats; our team confirms your booking, adjusts that amount against your total and shares the full payment schedule.</p>
      </div>
    </section>

    <section className="jj-final" aria-labelledby="jj-final-title">
      <div className="wrap jj-final-inner">
        <div className="jj-final-copy">
          <span className="jj-final-eyebrow">JAPAN · CHERRY BLOSSOM 2027</span>
          <h2 id="jj-final-title">Cherry blossoms,<br/><em>booked.</em></h2>
          <p>Reserve your seats with {formatInr(BOOKING_ADVANCE_AMOUNT)} today. Our team confirms your departure, shares your booking documents and supports you from Mumbai to Osaka and home again.</p>
          <div className="jj-final-actions">
            <Link href={firstOpenHref} className="jj-cta jj-cta-gold">{reserveLabel} <ArrowRight size={16} aria-hidden="true"/></Link>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="jj-cta jj-cta-outline"><MessageCircle size={16} aria-hidden="true"/> WhatsApp our team</a>
          </div>
          {openDeparture && <span className="jj-final-note">Next departure: {formatDeparture(openDeparture.date)}{typeof openDeparture.seatsAvailable === 'number' ? ` · ${openDeparture.seatsAvailable} seats left` : ''}</span>}
        </div>
        <aside className="jj-final-card" aria-label="Package summary">
          <span className="eyebrow">7N JAPAN - CHERRY BLOSSOM GETAWAY</span>
          <div className="jj-final-price"><strong>{formatInr(packagePrice)}</strong><span>per person · ex-Mumbai</span></div>
          <ul>
            <li><Check size={15} aria-hidden="true"/> Air India flights via Delhi</li>
            <li><Check size={15} aria-hidden="true"/> 4N Osaka + 3N Tokyo, 4-star</li>
            <li><Check size={15} aria-hidden="true"/> All meals & sightseeing included</li>
            <li><Check size={15} aria-hidden="true"/> Osaka–Tokyo Shinkansen</li>
          </ul>
          <p>Total for 2 adults: <strong>{formatInr(totalForTwo)}</strong> incl. GST</p>
        </aside>
      </div>
    </section>

    <div className="jj-credits-wrap">
      <p className="wrap jj-credits">Destination photography via Wikimedia Commons: {photoCredits.map((credit, index) => <span key={credit.label}>{credit.label} ({credit.href ? <a href={credit.href} target="_blank" rel="noopener noreferrer">{credit.license}</a> : credit.license}){index < photoCredits.length - 1 ? '; ' : '.'}</span>)}</p>
    </div>
  </article>
}
