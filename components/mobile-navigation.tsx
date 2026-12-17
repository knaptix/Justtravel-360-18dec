'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight, Menu, X } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry-button'

export function MobileNavigation({ links }: { links: string[][] }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1321px)')
    const closeOnDesktop = () => { if (desktop.matches) dialogRef.current?.close() }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  return (
    <div className="mobile-navigation">
      <button className="mobile-nav-trigger" type="button" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={open} onClick={() => { dialogRef.current?.showModal(); setOpen(true) }}>
        <span>Menu</span><Menu size={22} aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        className="mobile-nav-dialog"
        aria-labelledby="mobile-nav-title"
        onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close() }}
      >
        <div className="mobile-nav-panel">
          <div className="mobile-nav-top">
            <div><span className="mobile-nav-eyebrow">JUSTTRAVEL360</span><h2 id="mobile-nav-title">Where to next?</h2></div>
            <button className="mobile-nav-close" type="button" aria-label="Close navigation" onClick={() => dialogRef.current?.close()} autoFocus><X size={22} aria-hidden="true" /></button>
          </div>
          <nav className="mobile-nav-links" aria-label="Mobile navigation">
            {links.map(([label, href]) => (
              <Link key={label} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => dialogRef.current?.close()}>
                <span>{label}</span><ArrowRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <div className="mobile-nav-bottom">
            <EnquiryButton className="mobile-nav-cta">Plan your holiday <ArrowRight size={18} aria-hidden="true" /></EnquiryButton>
            <div className="mobile-nav-utilities">
              <a href="https://wa.me/917039673096" target="_blank" rel="noopener noreferrer">WhatsApp our team</a>
              <Link href="/booking" onClick={() => dialogRef.current?.close()}>Find booking</Link>
              <Link href="/support" onClick={() => dialogRef.current?.close()}>Help &amp; FAQs</Link>
              <Link href="/contact" onClick={() => dialogRef.current?.close()}>Contact us</Link>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  )
}
