'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const exploreLinks = [
  ['Family Holidays', '/family-holidays'],
  ['Honeymoon Holidays', '/honeymoon-holidays'],
  ['Holiday Packages', '/holiday-packages'],
  ['Destinations', '/destinations'],
  ['All Trips', '/trips'],
  ['Travel Experiences', '/experiences'],
]

const primaryLinks = [
  ['Fixed Departures', '/departures'],
  ['Hotels', '/hotels'],
  ['Flights & Visa', '/flights-visa'],
  ['About Us', '/about'],
] as const

export function DesktopNavigation() {
  const pathname = usePathname()
  const menuRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const isExploreActive = exploreLinks.some(([, href]) => pathname === href || pathname.startsWith(`${href}/`))

  return (
    <nav className="desktop-nav" aria-label="Main navigation">
      <div className="nav-dropdown" ref={menuRef}>
        <button
          className={`nav-dropdown-trigger${isExploreActive ? ' is-active' : ''}`}
          type="button"
          aria-expanded={open}
          aria-controls="explore-menu"
          onClick={() => setOpen((current) => !current)}
        >
          Holidays <ChevronDown size={15} aria-hidden="true" />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              id="explore-menu"
              className="nav-dropdown-panel"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.99 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <span className="nav-dropdown-label">FIND YOUR KIND OF JOURNEY</span>
              {exploreLinks.map(([label, href], index) => (
                <motion.div
                  key={href}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.16, delay: index * 0.025 }}
                >
                  <Link
                    href={href}
                    aria-current={pathname === href ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {label}
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {primaryLinks.map(([label, href]) => (
        <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
          {label}
        </Link>
      ))}
      <Link href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined}>Contact</Link>
    </nav>
  )
}
