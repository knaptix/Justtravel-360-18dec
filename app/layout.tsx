import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { SiteMotion } from '@/components/site-motion'
import { PageTransition } from '@/components/page-transition'
import { EnquiryButton } from '@/components/enquiry-button'
import './globals.css'
import './redesign.css'
import './motion.css'
import './typography.css'

const siteFont = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
export const metadata: Metadata = { metadataBase: new URL('https://www.justtravel360.in'), title: 'JUSTTRAVEL360 | Your Personal Travel Partner', description: 'Personalised family holidays, honeymoon experiences, fixed departure group tours and hotel reservations, planned with transparent pricing and reliable human support.', icons: { icon: '/justtravel360-logo.jpeg' }, openGraph: { siteName: 'JustTravel360', title: 'JUSTTRAVEL360 | Your Personal Travel Partner', description: 'Personalised holidays, hotel reservations and complete travel assistance from JustTravel360.', url: 'https://www.justtravel360.in', type: 'website' } }
export const viewport: Viewport = { themeColor: '#173F35' }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background" data-scroll-behavior="smooth"><head><link rel="preconnect" href="https://api.fontshare.com"/><link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous"/><link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap"/></head><body className={`${siteFont.variable} font-sans antialiased`}><SiteMotion/><PageTransition>{children}</PageTransition></body></html>
}
