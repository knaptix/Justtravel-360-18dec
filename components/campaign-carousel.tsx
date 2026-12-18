'use client'

import Image from 'next/image'
import { CalendarDays, MapPin, Search, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { getPromotions, getTrips } from '@/lib/cms'

type Promotion = Awaited<ReturnType<typeof getPromotions>>[number]
type Trip = Awaited<ReturnType<typeof getTrips>>[number]
type HeroSlide = { destination: string; description: string; image: string }

const heroBackgrounds = ['/home-hero-family.png', '/bali-coast.png', '/home-hero-group.png', '/spiti.png']

export function CampaignCarousel({ promotions, featuredTrips }: { promotions: Promotion[]; featuredTrips: Trip[] }) {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const slides: HeroSlide[] = promotions.length
    ? promotions.map(({ data }, index) => ({ destination: data.destination, description: data.description, image: heroBackgrounds[index % heroBackgrounds.length] }))
    : featuredTrips.slice(0, 4).map(({ data }, index) => ({ destination: data.location, description: data.description, image: heroBackgrounds[index % heroBackgrounds.length] }))
  const heroSlides = slides.length ? slides : [{ destination: 'Kashmir, India', description: 'Find the places, people and moments that make a journey unforgettable.', image: heroBackgrounds[0] }]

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
    <div className="jt-travel-hero-background" role="img" aria-label={`Travel landscape: ${currentSlide.destination}`}>
      {heroSlides.map((slide, index) => <Image key={`${slide.image}-${index}`} src={slide.image} alt="" fill priority={index === 0} sizes="100vw" className={`jt-travel-hero-image${index === activeSlide ? ' is-active' : ''}`}/>) }
    </div>
    <div className="jt-travel-hero-shade" aria-hidden="true"/>
    <div className="jt-travel-hero-content">
      <h1><span>Your Next Chapter</span><em>Starts Here.</em></h1>
      <p>Thoughtfully planned holidays, made for the moments you&apos;ll remember.</p>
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
      {heroSlides.map((slide, index) => <button key={`${slide.image}-${index}`} type="button" aria-label={`Show ${slide.destination}`} aria-pressed={activeSlide === index} className={index === activeSlide ? 'is-active' : ''} onClick={() => setActiveSlide(index)}/>) }
      <button className="jt-travel-hero-pause" type="button" onClick={() => setIsPaused((paused) => !paused)}>{isPaused ? 'Play slideshow' : 'Pause slideshow'}</button>
    </nav>}
  </section>
}
