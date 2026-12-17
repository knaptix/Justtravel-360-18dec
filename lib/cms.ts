import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

export const cms = createCms({ config })

function getTodayInIndia() {
  const dateParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const parts = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export async function getTrips() {
  return (await cms.getEntries('trips')).filter((trip) => trip.data.status === 'published')
}

export async function getDestinationHighlights() {
  return (await cms.getEntries('destinations')).filter((destination) => destination.data.status === 'published')
}

export async function getPromotions() {
  const today = getTodayInIndia()
  return (await cms.getEntries('promotions'))
    .filter(({ data }) => data.status === 'published' && (!data.validFrom || data.validFrom <= today) && (!data.validUntil || data.validUntil >= today))
    .sort((first, second) => first.data.sortOrder - second.data.sortOrder)
}

export async function getUpcomingDepartures() {
  const today = getTodayInIndia()
  return (await cms.getEntries('departures'))
    .filter(({ data }) => data.status === 'published' && data.departureDate >= today)
    .sort((first, second) => first.data.departureDate.localeCompare(second.data.departureDate))
}

export async function getReviews() {
  const collections = (await cms.getEntries('reviews')).filter(({ data }) => data.status === 'published')
  return collections.flatMap(({ data }) => data.reviews)
}

export async function getJournalStories() {
  return (await cms.getEntries('journal'))
    .filter((story) => story.data.status === 'published')
    .sort((first, second) => second.data.publishedAt.localeCompare(first.data.publishedAt))
}

export async function getJournalStory(slug: string) {
  const story = await cms.getEntry('journal', slug)
  return story?.data.status === 'published' ? story : null
}
