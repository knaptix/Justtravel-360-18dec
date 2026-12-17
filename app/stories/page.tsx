import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock3 } from 'lucide-react'
import type { Metadata } from 'next'
import { Header, Footer } from '@/components/site-shell'
import { getJournalStories } from '@/lib/cms'
import './journal.css'

export const metadata: Metadata = {
  title: 'Travel Journal & Destination Guides | JustTravel360',
  description: 'Explore destination guides, thoughtful travel ideas and planning notes from JustTravel360.',
  alternates: { canonical: 'https://www.justtravel360.in/stories' },
}

export const revalidate = 3600

export default async function StoriesIndexPage() {
  const stories = await getJournalStories()

  return <><Header/><main className="journal-list-page">
    <section className="journal-list-hero"><div className="wrap"><span className="jt-eyebrow">NOTES FROM THE ROAD</span><h1>Stories worth<br/>travelling for.</h1><p>A little inspiration, useful context and thoughtful planning for wherever you&apos;re headed next.</p></div></section>
    <section className="wrap journal-list-content" aria-label="Travel journal articles">
      {stories.length ? <div className="journal-list-grid">{stories.map(({ slug, data }) => <article className="journal-list-card" key={slug}>
        <Link href={`/stories/${slug}`} className="journal-list-image"><Image src={data.image} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw"/></Link>
        <div className="journal-list-copy"><span>{data.category} · {data.destination}</span><h2><Link href={`/stories/${slug}`}>{data.title}</Link></h2><p>{data.excerpt}</p><div><span><Clock3 size={14}/>{data.readTime}</span><Link href={`/stories/${slug}`}>Read story <ArrowRight size={15}/></Link></div></div>
      </article>)}</div> : <div className="journal-list-empty"><h2>New stories are on their way.</h2><p>Browse our journeys for destination ideas while our travel journal takes shape.</p><Link href="/trips">Explore journeys <ArrowRight size={16}/></Link></div>}
    </section>
  </main><Footer/></>
}
