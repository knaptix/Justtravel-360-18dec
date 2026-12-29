import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { bookingHref } from '@/lib/booking-catalog'
import { BOOKING_ADVANCE_AMOUNT, formatInr, packageOptionId } from '@/lib/booking-format'

type TripPackage = { name: string; price: number; includes: string }

const countWords = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
const ADVANCE_LABEL = formatInr(BOOKING_ADVANCE_AMOUNT)

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export function TripPackages({ packages, startingPrice, tripSlug }: { packages?: TripPackage[]; startingPrice?: number; tripSlug?: string }) {
  if (!packages?.length) return null
  const count = countWords[packages.length] ?? String(packages.length)
  return <section className="trip-packages" aria-labelledby="trip-packages-title">
    <span className="eyebrow">CHOOSE YOUR PACKAGE</span>
    <h2 className="trip-packages-title" id="trip-packages-title">{count} ways to travel this journey.</h2>
    <p className="trip-packages-intro">The places you visit stay the same — only the hotel category changes. Pick the one that suits you, and we will confirm the exact hotels for your dates.</p>
    <ul className="trip-package-list">
      {packages.map((item) => {
        const isStarting = startingPrice !== undefined && item.price === startingPrice
        return <li className={isStarting ? 'trip-package trip-package-starting' : 'trip-package'} key={item.name}>
          <span className="trip-package-name">{item.name}</span>
          <strong className="trip-package-price">{formatPrice(item.price)}</strong>
          <span className="trip-package-unit">per person</span>
          <span className="trip-package-includes">{item.includes}</span>
          {isStarting && <span className="trip-package-badge">Starting price</span>}
          {tripSlug && <Link className="trip-package-book" href={bookingHref({ tripSlug, packageId: packageOptionId(item.name) })}>Book now · {ADVANCE_LABEL} <ArrowRight size={14} aria-hidden="true"/></Link>}
        </li>
      })}
    </ul>
    <p className="trip-package-note">Indicative prices per person for the sample dates shown. Your final quote depends on your travel dates, room type and availability. Any package can be reserved with a flat {ADVANCE_LABEL} booking amount; the balance is payable later.</p>
  </section>
}
