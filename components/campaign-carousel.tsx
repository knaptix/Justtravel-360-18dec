'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays, MapPin, Search, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { getPromotions, getTrips } from '@/lib/cms'
import { formatInr } from '@/lib/booking-format'

type Promotion = Awaited<ReturnType<typeof getPromotions>>[number]
type Trip = Awaited<ReturnType<typeof getTrips>>[number]
type HeroSlide = {
  image: string
  imageAlt: string
  destination: string
  description: string
  tripSlug?: string
  tripTitle?: string
  priceFrom?: number
  ctaLabel?: string
  eyebrow?: string
}

const galleryAlt: Record<string, string> = {
  '/japan-cherry-blossom-7n/hero-chureito.jpg': 'Chureito Pagoda, Mount Fuji and full-bloom cherry blossoms in spring',
  '/japan-cherry-blossom-7n/fushimi-inari.jpg': 'Vermilion torii gates along the path at Fushimi Inari Taisha in Kyoto',
  '/japan-cherry-blossom-7n/dotonbori-osaka.jpg': 'Dotonbori canal and neon signboards at night in Osaka',
  '/japan-cherry-blossom-7n/kinkakuji-kyoto.jpg': 'Kinkaku-ji, the Golden Pavilion, reflected in its pond in Kyoto',
}

function imageAlt(image: string, fallback: string) {
  return galleryAlt[image] ?? fallback
}

export function CampaignCarousel({ promotions, featuredTrips }: { promotions: Promotion[]; featuredTrips: Trip[] }) {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const promotedSlides: HeroSlide[] = promotions.flatMap(({ data }) => {
    const images = [data.image, ...(data.gallery ?? [])].filter((image, index, list) => Boolean(image) && list.indexOf(image) === index)
    return images.map((image, index) => ({
      image,
      imageAlt: imageAlt(image, index === 0 ? `${data.title} — ${data.destination}` : `${data.destination} view from the ${data.title} itinerary`),
      destination: data.destination,
      description: data.description,
      tripSlug: data.tripSlug,
      tripTitle: data.title,
      priceFrom: data.priceFrom,
      ctaLabel: data.ctaLabel,
      eyebrow: data.eyebrow,
    }))
  })
  const tripSlides: HeroSlide[] = featuredTrips.slice(0, 4).map(({ slug, data }) => ({
    image: data.image,
    imageAlt: `${data.title} — ${data.location}`,
    destination: data.location,
    description: data.description,
    tripSlug: slug,
    tripTitle: data.title,
    priceFrom: typeof data.price === 'number' ? data.price : undefined,
    ctaLabel: 'View itinerary',
    eyebrow: 'FEATURED JOURNEY',
  }))
  const fallbackSlides: HeroSlide[] = [{
    image: '/home-hero-family.png',
    imageAlt: 'A family taking in a mountain lake in Kashmir',
    destination: 'Kashmir, India',
    description: 'Thoughtfully planned holidays, made for the moments you\u2019ll remember.',
  }]
  const heroSlides = promotedSlides.length ? promotedSlides : tripSlides.length ? tripSlides : fallbackSlides

  useEffect(() => {
    if (isPaused || heroSlides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const interval = window.setInterval(() => setActiveSlide((current) => (current + 1) % heroSlides.length), 6500)
    return () => window.clearInterval(interval)
  }, [isPaused, heroSlides.length])

  useEffect(() => {
    setActiveSlide((current) => Math.min(current, heroSlides.length - 1))
  }, [heroSlides.length])

  const currentSlide = heroSlides[activeSlide]

  return <section className="jt-travel-hero" aria-label="Find your next journey">
    <div className="jt-travel-hero-background" role="img" aria-label={`Travel photograph: ${currentSlide.imageAlt}`}>
      {heroSlides.map((slide, index) => <Image key={`${slide.image}-${index}`} src={slide.image} alt="" fill priority={index === 0} sizes="100vw" className={`jt-travel-hero-image${index === activeSlide ? ' is-active' : ''}`}/>) }
    </div>
    <div className="jt-travel-hero-shade" aria-hidden="true"/>
    <div className="jt-travel-hero-content">
      {currentSlide.tripSlug && <Link href={`/trips/${currentSlide.tripSlug}`} className="jt-travel-hero-feature">
        <span>{currentSlide.eyebrow ?? 'NOW FEATURING'}</span>
        <strong>{currentSlide.tripTitle}</strong>
        <ArrowRight size={15} aria-hidden="true"/>
      </Link>}
      <h1><span>Your Next Chapter</span><em>Starts Here.</em></h1>
      <p>{currentSlide.description}</p>
      {currentSlide.tripSlug && <div className="jt-travel-hero-actions">
        <Link href={`/trips/${currentSlide.tripSlug}`} className="jt-travel-hero-cta">{currentSlide.ctaLabel ?? 'Explore the itinerary'} <ArrowRight size={16} aria-hidden="true"/></Link>
        {typeof currentSlide.priceFrom === 'number' && <span className="jt-travel-hero-price">From <strong>{formatInr(currentSlide.priceFrom)}</strong> / person</span>}
      </div>}
    </div>
    <form className="jt-travel-search" action="/trips" method="get" role="search">
      <label className="jt-travel-search-field">
        <MapPin size={18} aria-hidden="true"/>
        <span className="sr-only">Destination</span>
        <input type="search" name="destination" placeholder="Where do you want to go?"/>
      </label>
      <label className="jt-travel-search-field">
        <CalendarDays size={18} aria-hidden="true"/>
        <span className="sr-only">Trip duration</span>
        <select name="duration" defaultValue=""><option value="">Select duration</option><option value="5">Up to 5 days</option><option value="8">Up to 8 days</option><option value="12">Up to 12 days</option></select>
      </label>
      <label className="jt-travel-search-field">
        <UsersRound size={18} aria-hidden="true"/>
        <span className="sr-only">Travellers</span>
        <select name="travelers" defaultValue="2"><option value="1">1 traveller</option><option value="2">2 travellers</option><option value="3">3 travellers</option><option value="4">4 travellers</option><option value="5">5 travellers</option><option value="6">6+ travellers</option></select>
      </label>
      <button className="jt-travel-search-submit" type="submit" aria-label="Search trips"><Search size={20} aria-hidden="true"/><span className="sr-only">Search trips</span></button>
    </form>
    {heroSlides.length > 1 && <nav className="jt-travel-hero-controls" aria-label="Featured destination backgrounds">
      {heroSlides.map((slide, index) => <button key={`${slide.image}-${index}`} type="button" aria-label={`Show ${slide.destination} (${index + 1} of ${heroSlides.length})`} aria-pressed={activeSlide === index} className={index === activeSlide ? 'is-active' : ''} onClick={() => setActiveSlide(index)}/>) }
      <button className="jt-travel-hero-pause" type="button" onClick={() => setIsPaused((paused) => !paused)}>{isPaused ? 'Play slideshow' : 'Pause slideshow'}</button>
    </nav>}
  </section>
}
