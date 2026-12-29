import type { getTrips, getUpcomingDepartures } from '@/lib/cms'
import { packageOptionId } from '@/lib/booking-format'

export type TripEntry = Awaited<ReturnType<typeof getTrips>>[number]
export type DepartureEntry = Awaited<ReturnType<typeof getUpcomingDepartures>>[number]

export type BookablePackage = {
  id: string
  name: string
  price: number
  includes: string | null
  isStarting: boolean
}

export type BookableJourney = {
  key: string
  kind: 'departure' | 'trip'
  tripSlug: string | null
  departureSlug: string | null
  title: string
  destination: string
  duration: string
  image: string
  region: string
  category: string
  description: string
  departureDate: string | null
  seatsAvailable: number | null
  packages: BookablePackage[]
  priceFrom: number
}

export type DepartureDateOption = {
  slug: string
  date: string
  price: number
  seatsAvailable: number | null
  soldOut: boolean
}

export type DepartureJourneyGroup = {
  key: string
  title: string
  destination: string
  duration: string
  image: string
  description: string
  category: string
  region: string
  tripSlug: string | null
  dates: DepartureDateOption[]
}

export function departureJourneyKey(departureSlug: string) {
  return `departure:${departureSlug}`
}

export function tripJourneyKey(tripSlug: string) {
  return `trip:${tripSlug}`
}

/** Link into the checkout with a preselected journey, package or fixed departure date. */
export function bookingHref({
  tripSlug,
  departureSlug,
  packageId,
}: {
  tripSlug?: string | null
  departureSlug?: string | null
  packageId?: string | null
}) {
  const params = new URLSearchParams()
  if (departureSlug) params.set('departure', departureSlug)
  else if (tripSlug) params.set('trip', tripSlug)
  if (packageId && packageId !== 'standard') params.set('package', packageId)
  const query = params.toString()
  return `/departures/book${query ? `?${query}` : ''}`
}

function tripLookup(trips: TripEntry[]) {
  return new Map(trips.map((trip) => [trip.slug, trip.data]))
}

/** One card per fixed-departure journey, with every confirmed date inside it. */
export function buildDepartureJourneyGroups(departures: DepartureEntry[], trips: TripEntry[]): DepartureJourneyGroup[] {
  const tripBySlug = tripLookup(trips)
  const groups = new Map<string, DepartureJourneyGroup>()

  for (const departure of departures) {
    const { data } = departure
    const trip = data.tripSlug ? tripBySlug.get(data.tripSlug) : undefined
    const key = data.tripSlug ?? `${data.destination}-${data.title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const existing = groups.get(key)
    const dateOption: DepartureDateOption = {
      slug: departure.slug,
      date: data.departureDate,
      price: data.pricePerPerson,
      seatsAvailable: data.seatsAvailable ?? null,
      soldOut: data.seatsAvailable === 0,
    }

    if (existing) {
      existing.dates.push(dateOption)
    } else {
      groups.set(key, {
        key,
        title: data.title,
        destination: data.destination,
        duration: data.duration,
        image: data.image,
        description: trip?.description ?? `A confirmed group departure to ${data.destination}.`,
        category: trip?.category ?? '',
        region: trip?.region ?? '',
        tripSlug: data.tripSlug ?? null,
        dates: [dateOption],
      })
    }
  }

  return [...groups.values()]
    .map((group) => ({
      ...group,
      dates: [...group.dates].sort((first, second) => first.date.localeCompare(second.date)),
    }))
    .sort((first, second) => {
      const firstOpen = first.dates.find((date) => !date.soldOut)?.date ?? first.dates[0]?.date ?? ''
      const secondOpen = second.dates.find((date) => !date.soldOut)?.date ?? second.dates[0]?.date ?? ''
      return firstOpen.localeCompare(secondOpen)
    })
}

/**
 * Every journey that can be reserved right now: each open fixed-departure date plus
 * every published itinerary that has a price or priced package options.
 */
export function buildBookableCatalog(trips: TripEntry[], departures: DepartureEntry[]): BookableJourney[] {
  const tripBySlug = tripLookup(trips)
  const catalog: BookableJourney[] = []

  for (const departure of departures) {
    const { data } = departure
    if (data.seatsAvailable === 0) continue
    const trip = data.tripSlug ? tripBySlug.get(data.tripSlug) : undefined
    catalog.push({
      key: departureJourneyKey(departure.slug),
      kind: 'departure',
      tripSlug: data.tripSlug ?? null,
      departureSlug: departure.slug,
      title: data.title,
      destination: data.destination,
      duration: data.duration,
      image: data.image,
      region: trip?.region ?? '',
      category: trip?.category ?? '',
      description: trip?.description ?? `A confirmed group departure to ${data.destination}.`,
      departureDate: data.departureDate,
      seatsAvailable: data.seatsAvailable ?? null,
      packages: [
        {
          id: 'standard',
          name: 'Fixed departure',
          price: data.pricePerPerson,
          includes: `Departure on ${data.departureDate}`,
          isStarting: true,
        },
      ],
      priceFrom: data.pricePerPerson,
    })
  }

  for (const trip of trips) {
    const { data } = trip
    const pricedPackages = (data.packages ?? []).filter((item) => item.price > 0)
    const hasStartingPrice = typeof data.price === 'number' && data.price > 0
    if (!pricedPackages.length && !hasStartingPrice) continue

    const usedIds = new Set<string>()
    const packages: BookablePackage[] = pricedPackages.length
      ? pricedPackages.map((item) => {
          let id = packageOptionId(item.name)
          while (usedIds.has(id)) id = `${id}-${usedIds.size + 1}`
          usedIds.add(id)
          return {
            id,
            name: item.name,
            price: item.price,
            includes: item.includes || null,
            isStarting: hasStartingPrice && item.price === data.price,
          }
        })
      : [
          {
            id: 'standard',
            name: 'Standard package',
            price: data.price as number,
            includes: null,
            isStarting: true,
          },
        ]

    catalog.push({
      key: tripJourneyKey(trip.slug),
      kind: 'trip',
      tripSlug: trip.slug,
      departureSlug: null,
      title: data.title,
      destination: data.location,
      duration: data.duration,
      image: data.image,
      region: data.region,
      category: data.category,
      description: data.description,
      departureDate: null,
      seatsAvailable: null,
      packages,
      priceFrom: Math.min(...packages.map((item) => item.price)),
    })
  }

  return catalog
}

export function resolveBookingSelection(
  catalog: BookableJourney[],
  selection: { journeyKey?: string | null; packageId?: string | null },
) {
  const journey = catalog.find((item) => item.key === selection.journeyKey)
  if (!journey) return null
  const pkg =
    journey.packages.find((item) => item.id === selection.packageId) ??
    journey.packages.find((item) => item.isStarting) ??
    journey.packages[0]
  if (!pkg) return null
  return { journey, pkg }
}
