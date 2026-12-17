'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { getPromotions, getTrips } from '@/lib/cms'

type Promotion = Awaited<ReturnType<typeof getPromotions>>[number]
type Trip = Awaited<ReturnType<typeof getTrips>>[number]
type CampaignSlide = {
  title: string
  eyebrow: string
  destination: string
  description: string
  image: string
  href: string
  ctaLabel: string
  price?: number
  validUntil?: string
  isPromotion: boolean
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function CampaignCarousel({ promotions, featuredTrips }: { promotions: Promotion[]; featuredTrips: Trip[] }) {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const slides: CampaignSlide[] = promotions.length
    ? promotions.map(({ data }) => ({
        title: data.title,
        eyebrow: data.eyebrow,
        destination: data.destination,
        description: data.description,
        image: data.image,
        href: data.tripSlug ? `/trips/${data.tripSlug}` : '/trips',
        ctaLabel: data.ctaLabel,
        price: data.priceFrom,
        validUntil: data.validUntil,
        isPromotion: true,
      }))
    : featuredTrips.slice(0, 4).map(({ slug, data }) => ({
        title: data.title,
        eyebrow: 'FEATURED JOURNEY',
        destination: data.location,
        description: data.description,
        image: data.image,
        href: `/trips/${slug}`,
        ctaLabel: 'View this journey',
        price: data.price,
        isPromotion: false,
      }))

  useEffect(() => {
    if (isPaused || slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const interval = window.setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 6500)
    return () => window.clearInterval(interval)
  }, [isPaused, slides.length])

  useEffect(() => {
    setActiveSlide((current) => Math.min(current, Math.max(slides.length - 1, 0)))
  }, [slides.length])

  const currentSlide = slides[activeSlide]
  const moveSlide = (direction: -1 | 1) => setActiveSlide((current) => (current + direction + slides.length) % slides.length)

  if (!currentSlide) {
    return <section className="jt-campaign jt-campaign-empty" aria-labelledby="jt-campaign-title">
      <div className="jt-campaign-copy">
        <span className="jt-eyebrow">YOUR WORLD. YOUR WAY.</span>
        <h1 id="jt-campaign-title">Discover more.<br/>Travel better.</h1>
        <p>Tell us what you want from a journey. We&apos;ll help you find the right way to get there.</p>
        <Link className="jt-button jt-button-gold" href="/contact">Plan your holiday <ArrowRight size={17}/></Link>
      </div>
      <div className="jt-campaign-image"><Image src="/home-hero-family.png" alt="A family enjoying a mountain holiday together" fill priority sizes="(max-width: 900px) 100vw, 48vw"/></div>
    </section>
  }

  return <section className="jt-campaign" aria-roledescription="carousel" aria-label={promotions.length ? 'Current travel offers' : 'Featured holiday journeys'}>
    <div className="jt-campaign-copy" key={`${activeSlide}-copy`}>
      <span className="jt-eyebrow">{currentSlide.eyebrow}</span>
      <p className="jt-campaign-destination">{currentSlide.destination}</p>
      <h1>{currentSlide.title}</h1>
      <p className="jt-campaign-description">{currentSlide.description}</p>
      <div className="jt-campaign-facts">
        <span>{currentSlide.price ? <><small>From</small><strong>{formatPrice(currentSlide.price)}</strong><small>per person</small></> : <><small>Pricing</small><strong>Tailored to your plans</strong></>}</span>
        {currentSlide.validUntil && <span><small>Offer valid through</small><strong>{formatDate(currentSlide.validUntil)}</strong></span>}
      </div>
      <div className="jt-campaign-actions">
        <Link className="jt-button jt-button-gold" href={currentSlide.href}>{currentSlide.ctaLabel} <ArrowRight size={17}/></Link>
        <Link className="jt-campaign-text-link" href="/contact">Talk to a travel expert</Link>
      </div>
      {currentSlide.price && !currentSlide.isPromotion && <p className="jt-campaign-price-note">Indicative price from our current trip listing; confirm final pricing, inclusions and availability with our team.</p>}
    </div>
    <div className="jt-campaign-visual">
      <div className="jt-campaign-image" key={`${activeSlide}-image`}>
        <Image src={currentSlide.image} alt="" fill priority={activeSlide === 0} sizes="(max-width: 900px) 100vw, 48vw"/>
      </div>
      <div className="jt-campaign-image-caption"><span>{currentSlide.isPromotion ? 'JUSTTRAVEL360 OFFER' : 'A JOURNEY TO LOOK FORWARD TO'}</span><strong>{currentSlide.destination}</strong></div>
      {slides.length > 1 && <div className="jt-campaign-controls">
        <div className="jt-campaign-dots" aria-label="Choose a journey">
          {slides.map((slide, index) => <button key={`${slide.title}-${index}`} type="button" aria-label={`Show ${slide.title}`} aria-current={activeSlide === index ? 'true' : undefined} onClick={() => setActiveSlide(index)}/>) }
        </div>
        <button className="jt-campaign-pause" type="button" aria-label={isPaused ? 'Play campaign slider' : 'Pause campaign slider'} onClick={() => setIsPaused((paused) => !paused)}>{isPaused ? 'Play' : 'Pause'}</button>
        <div className="jt-campaign-arrows">
          <button type="button" aria-label="Previous journey" onClick={() => moveSlide(-1)}><ChevronLeft size={19}/></button>
          <button type="button" aria-label="Next journey" onClick={() => moveSlide(1)}><ChevronRight size={19}/></button>
        </div>
      </div>}
    </div>
  </section>
}
