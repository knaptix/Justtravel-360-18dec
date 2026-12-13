import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque } from 'next/font/google'
import { SiteMotion } from '@/components/site-motion'
import { EnquiryButton } from '@/components/enquiry-button'
import './globals.css'
import './redesign.css'
import './motion.css'
import './typography.css'

const siteFont = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' })
export const metadata: Metadata = { title: 'JUSTTRAVEL360 | We build through travel', description: 'Discover thoughtfully curated journeys, meaningful connections and adventures worth remembering.' }
export const viewport: Viewport = { themeColor: '#173F35' }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${siteFont.variable} font-sans antialiased`}><SiteMotion/>{children}<EnquiryButton autoOpenDelay={8000} hideTrigger>Plan a trip</EnquiryButton></body></html>
}
