import { Header, Footer } from '@/components/site-shell'
import { Homepage } from '@/components/homepage'
import { getTrips } from '@/lib/cms'
import './homepage.css'

export default async function Home() {
  const trips = await getTrips()
  return <><Header/><main><Homepage trips={trips}/></main><Footer/></>
}
