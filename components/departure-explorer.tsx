'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { ArrowRight, Clock3, MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry-button'

export type DepartureTrip = {
  slug: string
  data: {
    title: string
    location: string
    duration: string
    category: string
    image: string
    description: string
    region: string
  }
}

type RegionFilter = 'All journeys' | 'India' | 'International'
type DurationFilter = 'any' | 'short' | 'week' | 'long'

const regionOptions: RegionFilter[] = ['All journeys', 'India', 'International']

function durationMatches(duration: string, filter: DurationFilter) {
  if (filter === 'any') return true
  const days = Number.parseInt(duration, 10)
  if (!days) return false
  if (filter === 'short') return days <= 5
  if (filter === 'week') return days >= 6 && days <= 8
  return days >= 9
}

export function DepartureExplorer({ trips }: { trips: DepartureTrip[] }) {
  const [region, setRegion] = useState<RegionFilter>('All journeys')
  const [search, setSearch] = useState('')
  const [travelStyle, setTravelStyle] = useState('all')
  const [duration, setDuration] = useState<DurationFilter>('any')
  const reduceMotion = useReducedMotion()

  const travelStyles = useMemo(() => [...new Set(
    trips.flatMap(({ data }) => data.category.split('·').map((style) => style.trim()).filter(Boolean)),
  )].sort((first, second) => first.localeCompare(second)), [trips])

  const filteredTrips = useMemo(() => {
    const query = search.trim().toLowerCase()
    return trips.filter(({ data }) => {
      const matchesRegion = region === 'All journeys' || data.region.toLowerCase() === region.toLowerCase()
      const searchableText = `${data.title} ${data.location} ${data.category} ${data.description}`.toLowerCase()
      const matchesSearch = !query || searchableText.includes(query)
      const matchesStyle = travelStyle === 'all' || data.category.toLowerCase().includes(travelStyle.toLowerCase())
      return matchesRegion && matchesSearch && matchesStyle && durationMatches(data.duration, duration)
    })
  }, [duration, region, search, travelStyle, trips])

  const hasFilters = region !== 'All journeys' || search.length > 0 || travelStyle !== 'all' || duration !== 'any'
  const resetFilters = () => {
    setRegion('All journeys')
    setSearch('')
    setTravelStyle('all')
    setDuration('any')
  }

  return <section className="departure-explorer" id="departure-journeys" aria-labelledby="departure-journeys-title">
    <div className="departure-explorer-inner">
      <div className="departure-explorer-heading">
        <div>
          <span className="service-eyebrow">THE GROUP JOURNEY COLLECTION</span>
          <h2 id="departure-journeys-title">Find a route worth sharing.</h2>
          <p>Browse our sample itineraries, then ask the team which journeys can be arranged as a group departure.</p>
        </div>
        <div className="departure-collection-count" aria-live="polite">
          <strong>{filteredTrips.length.toString().padStart(2, '0')}</strong>
          <span>{filteredTrips.length === 1 ? 'journey to explore' : 'journeys to explore'}</span>
        </div>
      </div>

      <div className="departure-filter-panel">
        <div className="departure-region-filters" role="group" aria-label="Filter trips by region">
          {regionOptions.map((option) => <button key={option} type="button" className={region === option ? 'is-active' : ''} aria-pressed={region === option} onClick={() => setRegion(option)}>{option}</button>)}
        </div>
        <div className="departure-filter-controls">
          <label className="departure-search-field">
            <span className="sr-only">Search journeys by destination</span>
            <Search size={18} aria-hidden="true"/>
            <input type="search" value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder="Search a destination or trip" />
          </label>
          <label className="departure-select-field">
            <span className="sr-only">Filter by travel style</span>
            <SlidersHorizontal size={17} aria-hidden="true"/>
            <select value={travelStyle} onChange={(event) => setTravelStyle(event.currentTarget.value)}>
              <option value="all">All travel styles</option>
              {travelStyles.map((style) => <option key={style} value={style}>{style}</option>)}
            </select>
          </label>
          <label className="departure-select-field departure-duration-field">
            <span className="sr-only">Filter by trip duration</span>
            <Clock3 size={17} aria-hidden="true"/>
            <select value={duration} onChange={(event) => setDuration(event.currentTarget.value as DurationFilter)}>
              <option value="any">Any duration</option>
              <option value="short">Up to 5 days</option>
              <option value="week">6–8 days</option>
              <option value="long">9+ days</option>
            </select>
          </label>
        </div>
      </div>

      <p className="departure-schedule-note"><span aria-hidden="true">!</span><span><strong>Planning a fixed departure?</strong> These are sample itineraries, not confirmed group dates. Ask us to confirm schedules, prices and availability before booking.</span></p>

      {filteredTrips.length > 0 ? <div className="departure-trip-grid">
        <AnimatePresence initial={false} mode="popLayout">
          {filteredTrips.map((trip, index) => {
            const categories = trip.data.category.split('·').map((style) => style.trim()).filter(Boolean)
            return <motion.article key={trip.slug} className="departure-trip-card" layout={!reduceMotion} initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: reduceMotion ? 0 : 0.28, delay: reduceMotion ? 0 : Math.min(index * 0.035, 0.14) }}>
              <div className="departure-trip-image">
                <Link href={`/trips/${trip.slug}`} aria-label={`Explore itinerary: ${trip.data.title}`}>
                  <Image src={trip.data.image} alt="" fill sizes="(max-width: 680px) 100vw, (max-width: 980px) 50vw, 33vw"/>
                </Link>
                <span className="departure-trip-region"><MapPin size={13} aria-hidden="true"/>{trip.data.region}</span>
              </div>
              <div className="departure-trip-content">
                <div className="departure-trip-kicker">SAMPLE GROUP JOURNEY</div>
                <Link href={`/trips/${trip.slug}`} className="departure-trip-title"><h3>{trip.data.title}</h3></Link>
                <p className="departure-trip-location">{trip.data.location}</p>
                <div className="departure-trip-facts"><span><Clock3 size={15} aria-hidden="true"/>{trip.data.duration}</span><span>{categories[0] || 'Discover'}</span></div>
                <p className="departure-trip-description">{trip.data.description}</p>
                <div className="departure-trip-actions">
                  <Link href={`/trips/${trip.slug}`} className="departure-itinerary-link">View itinerary <ArrowRight size={15} aria-hidden="true"/></Link>
                  <EnquiryButton destination={trip.data.location} holidayType="Fixed Departure" enquiryContext={`a group departure to ${trip.data.location} (${trip.data.title})`} className="departure-enquire-button">Ask about dates</EnquiryButton>
                </div>
              </div>
            </motion.article>
          })}
        </AnimatePresence>
      </div> : <div className="departure-empty-state" role="status">
        <div className="departure-empty-icon"><Search size={22} aria-hidden="true"/></div>
        <h3>No journeys match those filters.</h3>
        <p>Try another destination, style or trip length to see more options.</p>
        <button type="button" onClick={resetFilters}>Clear all filters <ArrowRight size={15} aria-hidden="true"/></button>
      </div>}

      <div className="departure-explorer-footer">
        <p>Want to travel with friends or meet new people along the way?</p>
        <EnquiryButton holidayType="Fixed Departure" enquiryContext="planning a group departure" className="departure-group-cta">Tell us what you have in mind <ArrowRight size={16} aria-hidden="true"/></EnquiryButton>
      </div>
    </div>
  </section>
}
