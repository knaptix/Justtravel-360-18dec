import { Header, Footer } from '@/components/site-shell'
import { Homepage } from '@/components/homepage'
import { getCompanyStats, getDestinationHighlights, getTrips } from '@/lib/cms'
import './homepage.css'

export default async function Home() {
  const [trips, companyStats, destinations] = await Promise.all([getTrips(), getCompanyStats(), getDestinationHighlights()])
  return <><Header/><main><Homepage trips={trips} companyStats={companyStats} destinations={destinations}/></main><Footer/></>
}
