import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock3 } from 'lucide-react'
import type { getJournalStories } from '@/lib/cms'

type JournalStory = Awaited<ReturnType<typeof getJournalStories>>[number]

export function JournalSection({ stories }: { stories: JournalStory[] }) {
  if (!stories.length) return null

  return <section className="jt-journal wrap" aria-labelledby="jt-journal-title">
    <div className="jt-section-heading">
      <div><span className="jt-eyebrow">TRAVEL JOURNAL</span><h2 id="jt-journal-title">A little inspiration<br/>for your next big journey.</h2></div>
      <p>Destination ideas and practical notes to help you plan with more confidence.</p>
    </div>
    <div className="jt-journal-grid">
      {stories.slice(0, 3).map(({ slug, data }) => <article className="jt-journal-card" key={slug}>
        <Link href={`/stories/${slug}`} className="jt-journal-image"><Image src={data.image} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw"/></Link>
        <div className="jt-journal-copy"><span className="jt-journal-category">{data.category}</span><h3><Link href={`/stories/${slug}`}>{data.title}</Link></h3><p>{data.excerpt}</p><div><span><Clock3 size={14}/>{data.readTime}</span><Link href={`/stories/${slug}`} aria-label={`Read ${data.title}`}>Read story <ArrowRight size={15}/></Link></div></div>
      </article>)}
    </div>
    <Link href="/stories" className="jt-journal-all">Visit the travel journal <ArrowRight size={16}/></Link>
  </section>
}
