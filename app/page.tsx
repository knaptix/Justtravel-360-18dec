import { Header, Footer } from '@/components/site-shell'
import { Homepage } from '@/components/homepage'
import { getDestinationHighlights, getJournalStories, getPromotions, getReviews, getTrips, getUpcomingDepartures } from '@/lib/cms'
import './homepage.css'

export const revalidate = 300

export default async function Home() {
  const [trips, destinations, promotions, departures, journalStories, reviews] = await Promise.all([
    getTrips(),
    getDestinationHighlights(),
    getPromotions(),
    getUpcomingDepartures(),
    getJournalStories(),
    getReviews(),
  ])

  return <><Header overlay/><main><Homepage trips={trips} destinations={destinations} promotions={promotions} departures={departures} journalStories={journalStories} reviews={reviews}/></main><Footer/></>
}
