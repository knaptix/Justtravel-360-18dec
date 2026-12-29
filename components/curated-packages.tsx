'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useId, useRef } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { bookingHref } from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr } from '@/lib/booking-format'

type FeaturedTrip = {
  slug: string
  data: {
    title: string
    location: string
    duration: string
    category: string
    image: string
    description: string
    price?: number
  }
}

const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export function CuratedPackages({ trips, eyebrow = 'FEATURED HOLIDAYS', title = 'Journeys to look forward to.', description, allHref = '/trips', allLabel = 'View all packages', featuredSlugs = [] }: { trips: FeaturedTrip[]; eyebrow?: string; title?: string; description?: string; allHref?: string; allLabel?: string; featuredSlugs?: string[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const trackId = useId()
  const headingId = useId()

  function scrollTrack(direction: -1 | 1) {
    const track = trackRef.current
    const card = track?.querySelector<HTMLElement>('.jt-curated-card')
    if (!track || !card) return

    const gap = Number.parseFloat(getComputedStyle(track).gap) || 18
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({ left: direction * (card.offsetWidth + gap) * 2, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  if (trips.length === 0) return null

  return <section className="jt-curated" aria-labelledby={headingId}>
    <div className="wrap">
      <motion.div className="jt-section-heading jt-curated-heading" initial={reduceMotion ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}>
        <div><span className="jt-eyebrow">{eyebrow}</span><h2 id={headingId}>{title}</h2>{description && <p>{description}</p>}</div>
        <div className="jt-curated-actions">
          <Link href={allHref} className="jt-text-link">{allLabel} <ArrowRight size={16}/></Link>
          {trips.length > 1 && <div className="jt-curated-controls" aria-label="Package carousel controls">
            <button type="button" aria-label="Show previous packages" aria-controls={trackId} onClick={() => scrollTrack(-1)}><ChevronLeft size={20}/></button>
            <button type="button" aria-label="Show more packages" aria-controls={trackId} onClick={() => scrollTrack(1)}><ChevronRight size={20}/></button>
          </div>}
        </div>
      </motion.div>
      <div className={`jt-curated-track${trips.length <= 2 ? ' jt-curated-track--featured' : ''}`} id={trackId} ref={trackRef} role="list" aria-label={`${eyebrow.toLowerCase()} packages`} tabIndex={0}>
        {trips.map(({ slug, data }, index) => {
          const priced = typeof data.price === 'number'
          return <motion.article key={slug} className="jt-curated-card" role="listitem" initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: reduceMotion ? 0 : 0.62, delay: reduceMotion ? 0 : Math.min(index % 4, 3) * 0.08, ease: [0.22, 1, 0.36, 1] }} whileHover={reduceMotion ? undefined : { y: -5 }}>
            <Image src={data.image} alt="" fill priority={index === 0} sizes={trips.length <= 2 ? '(max-width: 600px) 82vw, (max-width: 1200px) 50vw, 680px' : '(max-width: 600px) 82vw, (max-width: 900px) 45vw, 340px'} className="jt-curated-image"/>
            <span className="jt-curated-tag">{data.category.split('·')[0].trim()}</span>
            {featuredSlugs.includes(slug) && <span className="jt-curated-new">Just added</span>}
            <div className="jt-curated-copy">
              <span className="jt-curated-location">{data.location}</span>
              <h3><Link href={`/trips/${slug}`} className="jt-curated-title-link">{data.title}</Link></h3>
              <p className="jt-curated-card-description">{data.description}</p>
              <div className="jt-curated-meta"><span>{data.duration}</span><span>{priced ? `From ${formatPrice(data.price as number)} / person` : 'Ask for current pricing'}</span></div>
              <div className="jt-curated-foot">
                {priced && <Link href={bookingHref({ tripSlug: slug })} className="jt-curated-book">Book now · {ADVANCE_LABEL} <ArrowRight size={15} aria-hidden="true"/></Link>}
                <Link href={`/trips/${slug}`} className="jt-curated-view">View itinerary <ArrowRight size={15} aria-hidden="true"/></Link>
              </div>
            </div>
          </motion.article>
        })}
      </div>
      <p className="jt-curated-note">Prices shown are indicative where listed. Confirm current pricing, inclusions and availability with our team before booking. Bookable journeys can be reserved with a flat {ADVANCE_LABEL} booking amount.</p>
    </div>
  </section>
}
