'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'

const slides = [
  { place: 'THE MOUNTAINS ARE CALLING', image: '/indian-travellers-kashmir.png', title: <>Go somewhere<br />that <em>moves you.</em></>, description: 'Find the places, people and moments that make a journey unforgettable.', destination: 'Kashmir' },
  { place: 'ISLAND TIME, ANYTIME', image: '/bali-coast.png', title: <>A little further.<br /><em>A lot more alive.</em></>, description: 'Trade the everyday for island coastlines and the freedom to slow down.', destination: 'Bali' },
  { place: 'TAKE THE SCENIC ROUTE', image: '/spiti.png', title: <>The best stories<br />start <em>out there.</em></>, description: 'Follow the open road to extraordinary landscapes and unexpected moments.', destination: 'Spiti' },
]

export function TravelHero() {
  const [active, setActive] = useState(0)
  const slide = slides[active]
  return <section className="hero" style={{ backgroundImage: `url(${slide.image})` }} aria-label="Discover your next journey">
    <div className="hero-shade" />
    <div className="wrap hero-content" key={active}>
      <div className="hero-kicker"><span /> {slide.place}</div>
      <h1>{slide.title}</h1>
      <p>{slide.description}</p>
      <div className="hero-buttons"><Link href="/trips" className="btn btn-primary">Explore trips <ArrowRight size={17} /></Link><Link href="/contact" className="btn btn-ghost">Plan your trip <ArrowRight size={17} /></Link></div>
      <div className="hero-note"><span /> EXPLORE MORE. FEEL MORE. REMEMBER FOREVER.</div>
    </div>
    <div className="hero-side"><span>YOUR STORY IS OUT THERE</span><ArrowDown size={16} /></div>
    <div className="hero-controls" aria-label="Choose a destination">{slides.map((item, index) => <button key={item.destination} type="button" className={index === active ? 'active' : ''} aria-label={`Show ${item.destination}`} aria-pressed={index === active} onClick={() => setActive(index)}><span>{String(index + 1).padStart(2, '0')}</span><i /></button>)}</div>
  </section>
}
