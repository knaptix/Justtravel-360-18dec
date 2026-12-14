'use client'

import { useState } from 'react'
import { ArrowRight, Compass, Heart, Plane, ShieldCheck, Sparkles, UsersRound } from 'lucide-react'

const experiences = [
  {
    id: 'family',
    label: 'Family holidays',
    image: '/home-hero-family.png',
    alt: 'A family taking in a mountain lake together',
    destination: 'KASHMIR · INDIA',
    headline: 'Make room for the moments that matter.',
    description: 'Comfortable stays, easy arrangements and thoughtful details for every generation.',
    benefits: [
      { icon: UsersRound, title: 'Family holiday specialists', text: 'Memorable experiences for every generation.' },
      { icon: Plane, title: 'Complete travel assistance', text: 'Hotels, flights, visas and transfers in one place.' },
    ],
  },
  {
    id: 'honeymoon',
    label: 'Honeymoon escapes',
    image: '/bali-coast.png',
    alt: 'A quiet tropical coastline in Bali',
    destination: 'BALI · INDONESIA',
    headline: 'Start your next chapter somewhere extraordinary.',
    description: 'Romantic stays and personal touches, planned around the way you want to celebrate.',
    benefits: [
      { icon: Heart, title: 'Honeymoon planning expertise', text: 'Personal touches for a celebration that feels like yours.' },
      { icon: Sparkles, title: 'Personalised travel solutions', text: 'Recommendations shaped around your needs and budget.' },
    ],
  },
  {
    id: 'groups',
    label: 'Group departures',
    image: '/home-hero-group.png',
    alt: 'A group of travellers sharing a mountain journey',
    destination: 'TOGETHER, OUT THERE',
    headline: 'Good journeys are even better shared.',
    description: 'Discover new places with like-minded travellers and a team coordinating the details.',
    benefits: [
      { icon: Compass, title: 'Curated group departures', text: 'Organised itineraries and coordinated assistance.' },
      { icon: ShieldCheck, title: 'Clear pricing, human support', text: 'Transparent quotations and a real team to help you.' },
    ],
  },
] as const

export function TravelBenefitsExperience() {
  const [activeId, setActiveId] = useState<(typeof experiences)[number]['id']>('family')
  const active = experiences.find((experience) => experience.id === activeId) ?? experiences[0]

  return (
    <section className="jt-proof-section jt-proof-experience" aria-labelledby="jt-proof-title">
      <div className="wrap">
        <header className="jt-proof-heading">
          <div>
            <span className="jt-eyebrow">WHY JUSTTRAVEL360?</span>
            <h2 id="jt-proof-title">More than a booking.<br />A partner for <em>every kind of journey.</em></h2>
          </div>
          <p>Thoughtful planning, clear communication and dependable human support, from the first conversation.</p>
        </header>

        <div className="jt-proof-layout">
          <div className="jt-proof-visual" key={active.id}>
            <img className="jt-proof-image" src={active.image} alt={active.alt} />
            <span className="jt-proof-location">{active.destination}</span>
            <div className="jt-proof-photo-caption">
              <span>YOUR JOURNEY, YOUR WAY</span>
              <h3>{active.headline}</h3>
              <p>{active.description}</p>
            </div>
          </div>

          <div className="jt-proof-content">
            <div className="jt-proof-tabs" role="group" aria-label="Choose a travel style">
              {experiences.map((experience) => (
                <button
                  key={experience.id}
                  type="button"
                  aria-pressed={active.id === experience.id}
                  onClick={() => setActiveId(experience.id)}
                >
                  {experience.label}
                </button>
              ))}
            </div>

            <div className="jt-proof-benefits" aria-live="polite" key={active.id}>
              {active.benefits.map(({ icon: Icon, title, text }) => (
                <article className="jt-proof-feature" key={title}>
                  <span className="jt-proof-feature-icon"><Icon size={21} aria-hidden="true" /></span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </article>
              ))}
              <a className="jt-proof-link" href="/contact">Plan a journey with us <ArrowRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
