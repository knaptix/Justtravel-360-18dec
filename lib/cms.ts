import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

export const cms = createCms({ config })
export async function getTrips() {
  return (await cms.getEntries('trips')).filter((trip) => trip.data.status === 'published')
}
