'use client'

import { useEffect } from 'react'
import { animate, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { usePathname } from 'next/navigation'

const revealTargets = [
  'main section:not(.jt-destinations) h1', 'main section:not(.jt-destinations) h2', 'main .section-heading > p',
  'main .vibe-card', 'main .trip-card', 'main .benefit-card',
  'main .journey-process-steps > div', 'main .faq-section details',
  'main .values-grid > div', 'main .experience-list > a',
  'main .gallery-item', 'main .policy-cards > a',
  'main .service-page > section', 'main .jt-specialty-card', 'main .jt-benefit', 'main .jt-proof-feature',
  'main .jt-services-list > a', 'main .jt-hotel-visuals',
  'main .jt-hotel-form', 'main .jt-inspiration-card', 'main .jt-final > .wrap',
  'main .inner-cta > .wrap',
].join(', ')

export function SiteMotion() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const siblings = entry.target.parentElement?.children
          const siblingIndex = siblings ? Array.from(siblings).indexOf(entry.target) : 0
          entry.target.removeAttribute('data-reveal')
          animate(entry.target, { opacity: [0, 1], y: [24, 0] }, {
            duration: 0.7,
            delay: Math.min(siblingIndex, 4) * 0.07,
            ease: [0.22, 1, 0.36, 1],
          })
          observer.unobserve(entry.target)
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' })

    const frame = requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>(revealTargets).forEach((element) => {
        if (element.getBoundingClientRect().top > window.innerHeight) {
          element.setAttribute('data-reveal', 'pending')
          observer.observe(element)
        }
      })
    })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.querySelectorAll('[data-reveal="pending"]').forEach((element) => element.removeAttribute('data-reveal'))
    }
  }, [pathname])

  return <motion.div
    className="reading-progress"
    aria-hidden="true"
    style={{ scaleX: reduceMotion ? 0 : smoothScrollProgress }}
  />
}
