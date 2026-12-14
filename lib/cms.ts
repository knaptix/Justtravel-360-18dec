import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

export const cms = createCms({ config })
export async function getTrips() {
  return (await cms.getEntries('trips')).filter((trip) => trip.data.status === 'published')
}

export async function getDestinationHighlights() {
  return (await cms.getEntries('destinations')).filter((destination) => destination.data.status === 'published')
}

export async function getCompanyStats() {
  const entry = await cms.getEntry('companyStats', 'our-numbers')
  return entry?.data.status === 'published' ? entry : null
}
