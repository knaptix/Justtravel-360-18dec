'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

const slides = [
  { src: '/home-hero-family.png', label: 'A family taking in a mountain lake in Kashmir' },
  { src: '/home-hero-haveli.png', label: 'An Indian family exploring a historic haveli courtyard in Jaipur' },
  { src: '/home-hero-group.png', label: 'A small group of travellers photographing a Himalayan valley' },
]

export function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length)
    }, 6500)
    return () => window.clearInterval(interval)
  }, [isPaused])

  return (
    <>
      <div className="jt-hero-image" role="img" aria-label={`Travel photograph: ${slides[activeSlide].label}`}>
        {slides.map((slide, index) => (
          <Image
            key={slide.src}
            src={slide.src}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            className={`jt-hero-slide${index === activeSlide ? ' is-active' : ''}`}
          />
        ))}
      </div>
      <nav className="jt-hero-controls" aria-label="Travel photo carousel">
        {slides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            className={`jt-hero-dot${index === activeSlide ? ' is-active' : ''}`}
            aria-label={`Show photo: ${slide.label}`}
            aria-pressed={index === activeSlide}
            onClick={() => setActiveSlide(index)}
          />
        ))}
        <button
          type="button"
          className="jt-hero-pause"
          onClick={() => setIsPaused((paused) => !paused)}
        >
          {isPaused ? 'Play slideshow' : 'Pause slideshow'}
        </button>
      </nav>
    </>
  )
}
