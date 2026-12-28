import type { MetadataRoute } from 'next'
import { getJournalStories, getTrips } from '@/lib/cms'

const baseUrl = 'https://www.justtravel360.in'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', 'trips', 'destinations', 'departures', 'experiences', 'family-holidays', 'honeymoon-holidays', 'hotels', 'holiday-packages', 'flights-visa', 'about', 'contact', 'support', 'gallery', 'stories', 'booking', 'policies', 'policies/terms', 'policies/privacy', 'policies/booking', 'policies/cancellation'].map((path) => ({
    url: `${baseUrl}/${path}`,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }))
  const [trips, stories] = await Promise.all([getTrips(), getJournalStories()])
  const tripRoutes = trips.map(({ slug }) => ({ url: `${baseUrl}/trips/${slug}`, changeFrequency: 'monthly' as const, priority: 0.6 }))
  const storyRoutes = stories.map(({ slug, data }) => ({ url: `${baseUrl}/stories/${slug}`, lastModified: new Date(data.publishedAt), changeFrequency: 'monthly' as const, priority: 0.5 }))
  return [...staticRoutes, ...tripRoutes, ...storyRoutes]
}
