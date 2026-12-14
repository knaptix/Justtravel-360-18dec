import { Header, Footer } from '@/components/site-shell'
import { Homepage } from '@/components/homepage'
import { getCompanyStats, getTrips } from '@/lib/cms'
import './homepage.css'

export default async function Home() {
  const [trips, companyStats] = await Promise.all([getTrips(), getCompanyStats()])
  return <><Header/><main><Homepage trips={trips} companyStats={companyStats}/></main><Footer/></>
}
