'use client'

import type { ReactNode } from 'react'
import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

export function DiscoveryReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function RevealOnScroll({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function DestinationCard({ href, title, description, image, index }: { href: string; title: string; description: string; image: string; index: number }) {
  const cardRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ['start end', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], [-14, 14])

  return (
    <motion.article
      ref={cardRef}
      className="jt-destination-card-shell"
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : Math.min(index % 3, 2) * 0.09, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { y: -6 }}
    >
      <Link href={href} className="jt-destination-card">
        <motion.div className="jt-destination-card-media" style={{ y: reduceMotion ? 0 : imageY }} whileHover={reduceMotion ? undefined : { scale: 1.055 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} aria-hidden="true">
          <Image src={image} alt="" fill sizes="(max-width: 600px) 92vw, (max-width: 1000px) 48vw, 34vw" />
        </motion.div>
        <span className="jt-destination-card-content">
          <span className="jt-destination-card-title">{title}</span>
          <span className="jt-destination-card-description">{description}</span>
          <span className="jt-destination-card-action">Explore destination <ArrowRight size={16} aria-hidden="true" /></span>
        </span>
      </Link>
    </motion.article>
  )
}
