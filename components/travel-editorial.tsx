import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import './travel-editorial.css'

export function TravelEditorial() {
  return (
    <>
      <section className="travel-moments" aria-labelledby="travel-moments-title">
        <div className="travel-editorial-wrap">
          <div className="travel-moments-heading">
            <div>
              <span className="eyebrow">THE MOMENTS BETWEEN</span>
              <h2 id="travel-moments-title">The best part?<br/><em>Sharing it.</em></h2>
            </div>
            <div className="travel-moments-intro">
              <p>It&apos;s the conversations, the detours and the people beside you that turn a journey into a story.</p>
              <Link href="/gallery" className="travel-editorial-link">Explore the gallery <ArrowRight size={18}/></Link>
            </div>
          </div>
          <div className="travel-moments-grid">
            <figure className="travel-moment travel-moment-wide">
              <img src="/indian-travellers-kashmir.png" alt="Friends overlooking a mountain valley" />
              <figcaption><span>THE JOURNEY IS BETTER TOGETHER</span><small>AI-generated inspirational image</small></figcaption>
            </figure>
            <figure className="travel-moment travel-moment-tall">
              <img src="/andaman-islands.png" alt="A tropical island and clear blue sea" />
              <figcaption><span>MORE MOMENTS TO REMEMBER</span><small>Inspirational image</small></figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="travel-journal" aria-labelledby="travel-journal-title">
        <div className="travel-editorial-wrap travel-journal-inner">
          <div className="travel-journal-copy">
            <span className="travel-journal-label">NOTES FROM THE ROAD</span>
            <h2 id="travel-journal-title">Every journey<br/><em>has a story.</em></h2>
            <p>The best journeys bring us closer — to new places, to new people, and to ourselves. Travel stories and guides are on their way.</p>
            <Link href="/stories" className="travel-journal-link">Discover travel stories <span><ArrowRight size={18}/></span></Link>
          </div>
          <div className="travel-journal-visual">
            <img src="/kashmir.png" alt="A boat on a lake beneath the mountains in Kashmir" />
            <div className="travel-journal-caption"><span>FOR THE CURIOUS TRAVELLER</span><strong>Stories are on their way.</strong></div>
          </div>
        </div>
      </section>
    </>
  )
}
