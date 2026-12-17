import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, ArrowRight, Clock3 } from 'lucide-react'
import { Content } from 'v0-cms/react'
import { Header, Footer } from '@/components/site-shell'
import { getJournalStories, getJournalStory } from '@/lib/cms'
import '../journal.css'

type StoryRouteProps = { params: Promise<{ slug: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  return (await getJournalStories()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: StoryRouteProps): Promise<Metadata> {
  const { slug } = await params
  const story = await getJournalStory(slug)
  if (!story) return {}
  const title = `${story.data.title} | JustTravel360 Travel Journal`
  const description = story.data.excerpt.slice(0, 155)
  const url = `https://www.justtravel360.in/stories/${slug}`
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: 'JustTravel360', type: 'article', images: [story.data.image] } }
}

export default async function JournalArticlePage({ params }: StoryRouteProps) {
  const { slug } = await params
  const story = await getJournalStory(slug)
  if (!story) notFound()

  return <><Header/><main className="journal-article-page">
    <article className="wrap journal-article">
      <Link href="/stories" className="journal-back"><ArrowLeft size={16}/> Travel journal</Link>
      <header className="journal-article-heading"><span className="jt-eyebrow">{story.data.category} · {story.data.destination}</span><h1>{story.data.title}</h1><p>{story.data.excerpt}</p><div><span><Clock3 size={15}/>{story.data.readTime}</span><time dateTime={story.data.publishedAt}>{new Date(`${story.data.publishedAt}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</time></div></header>
      <div className="journal-article-image"><Image src={story.data.image} alt="" fill priority sizes="(max-width: 900px) 100vw, 1200px"/></div>
      <div className="journal-article-body"><Content markdown={story.body} className="journal-prose"/></div>
      <aside className="journal-article-cta"><div><span className="jt-eyebrow">READY TO MAKE IT YOURS?</span><h2>Let&apos;s plan your next journey.</h2><p>Share what matters to you and our team can help you explore the right options.</p></div><Link href="/contact">Plan a holiday <ArrowRight size={16}/></Link></aside>
    </article>
  </main><Footer/></>
}
