import type { Metadata, Viewport } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import { SiteMotion } from '@/components/site-motion'
import { PageTransition } from '@/components/page-transition'
import { EnquiryButton } from '@/components/enquiry-button'
import './globals.css'
import './redesign.css'
import './motion.css'
import './typography.css'

const siteFont = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const headingFont = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-plus-jakarta', display: 'swap' })
export const metadata: Metadata = { metadataBase: new URL('https://www.justtravel360.in'), title: 'JustTravel360 | Your World. Your Way.', description: 'Explore personalised family holidays, romantic honeymoons, international and domestic journeys, fixed departures and complete travel services with JustTravel360.', icons: { icon: '/justtravel360-logo.jpeg' }, openGraph: { siteName: 'JustTravel360', title: 'JustTravel360 | Your World. Your Way.', description: 'Discover more, travel better and experience extraordinary journeys with one personal travel partner.', url: 'https://www.justtravel360.in', type: 'website' } }
export const viewport: Viewport = { themeColor: '#142D46' }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background" data-scroll-behavior="smooth"><body className={`${siteFont.variable} ${headingFont.variable} font-sans antialiased`}><SiteMotion/><PageTransition>{children}</PageTransition></body></html>
}
