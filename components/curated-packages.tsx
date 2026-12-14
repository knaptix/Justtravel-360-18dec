'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useId, useRef } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

type FeaturedTrip = {
  slug: string
  data: {
    title: string
    location: string
    duration: string
    category: string
    image: string
    region: string
  }
}

export function CuratedPackages({ trips }: { trips: FeaturedTrip[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const trackId = useId()

  function scrollTrack(direction: -1 | 1) {
    const track = trackRef.current
    const card = track?.querySelector<HTMLElement>('.jt-curated-card')
    if (!track || !card) return

    const gap = Number.parseFloat(getComputedStyle(track).gap) || 18
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({ left: direction * (card.offsetWidth + gap) * 2, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  if (trips.length === 0) return null

  return (
    <section className="jt-curated" aria-labelledby="curated-packages-title">
      <div className="wrap">
        <div className="jt-section-heading jt-curated-heading">
          <div>
            <span className="jt-eyebrow">CURATED PACKAGES</span>
            <h2 id="curated-packages-title">More than a trip.<br/><em>Stories to take home.</em></h2>
          </div>
          <div className="jt-curated-actions">
            <Link href="/trips" className="jt-text-link">Explore all packages <ArrowRight size={16}/></Link>
            <div className="jt-curated-controls" aria-label="Package carousel controls">
              <button type="button" aria-label="Show previous packages" aria-controls={trackId} onClick={() => scrollTrack(-1)}><ChevronLeft size={20}/></button>
              <button type="button" aria-label="Show more packages" aria-controls={trackId} onClick={() => scrollTrack(1)}><ChevronRight size={20}/></button>
            </div>
          </div>
        </div>
        <div className="jt-curated-track" id={trackId} ref={trackRef} role="list" aria-label="Featured holiday packages" tabIndex={0}>
          {trips.map(({ slug, data }) => (
            <Link key={slug} href={`/trips/${slug}`} className="jt-curated-card" role="listitem">
              <Image src={data.image} alt="" fill sizes="(max-width: 600px) 82vw, (max-width: 900px) 45vw, 340px" className="jt-curated-image"/>
              <span className="jt-curated-tag">{data.category.split('·')[0].trim()}</span>
              <div className="jt-curated-copy">
                <span className="jt-curated-location">{data.location}</span>
                <h3>{data.title}</h3>
                <div className="jt-curated-meta"><span>{data.duration}</span><span>View trip <ArrowRight size={15}/></span></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
