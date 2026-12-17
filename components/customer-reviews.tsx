'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react'

type Review = { reviewer: string; trip: string; quote: string; rating: number }
const REVIEWS_PER_PAGE = 3

export function CustomerReviews({ reviews }: { reviews: Review[] }) {
  const [page, setPage] = useState(0)
  const reduceMotion = useReducedMotion()
  const pageCount = Math.ceil(reviews.length / REVIEWS_PER_PAGE)
  const visibleReviews = reviews.slice(page * REVIEWS_PER_PAGE, (page + 1) * REVIEWS_PER_PAGE)
  const changePage = (nextPage: number) => setPage((nextPage + pageCount) % pageCount)

  if (!reviews.length) return null

  return <section className="jt-review-stories" aria-labelledby="jt-review-title">
    <div className="wrap">
      <div className="jt-review-heading">
        <div><span className="jt-eyebrow">REAL TRAVELLERS. REAL EXPERIENCES.</span><h2 id="jt-review-title">Good trips make<br/>great stories.</h2></div>
        <div className="jt-review-intro"><p>From family escapes to first-time adventures, hear directly from travellers who planned their journeys with JustTravel360.</p><div className="jt-review-controls" aria-label="Review pages"><button type="button" onClick={() => changePage(page - 1)} aria-label="Previous reviews"><ArrowLeft size={18}/></button><span aria-live="polite">{String(page + 1).padStart(2, '0')} <span aria-hidden="true">/</span> {String(pageCount).padStart(2, '0')}</span><button type="button" onClick={() => changePage(page + 1)} aria-label="Next reviews"><ArrowRight size={18}/></button></div></div>
      </div>
      <div className="jt-review-grid" aria-live="polite" aria-atomic="false">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={page} className="jt-review-page">
            {visibleReviews.map((review, index) => <motion.article key={`${page}-${review.reviewer}`} className="jt-review-card" initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -10 }} transition={{ duration: reduceMotion ? 0 : 0.34, delay: reduceMotion ? 0 : index * 0.08 }} whileHover={reduceMotion ? undefined : { y: -5 }}>
              <div className="jt-review-card-top"><span className="jt-review-quote-icon"><Quote size={19} aria-hidden="true"/></span><span className="jt-review-stars" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: review.rating }, (_, star) => <Star key={star} size={15} fill="currentColor" aria-hidden="true"/>)}</span></div>
              <p className="jt-review-quote">&ldquo;{review.quote}&rdquo;</p>
              <div className="jt-review-author"><span className="jt-review-avatar" aria-hidden="true">{review.reviewer.slice(0, 1).toUpperCase()}</span><span><strong>{review.reviewer}</strong><small>{review.trip}</small></span></div>
            </motion.article>)}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="jt-review-pagination" role="group" aria-label="Choose review page">{Array.from({ length: pageCount }, (_, index) => <button key={index} type="button" onClick={() => setPage(index)} aria-label={`Show review page ${index + 1}`} aria-current={page === index ? 'page' : undefined}/>)}</div>
    </div>
  </section>
}
