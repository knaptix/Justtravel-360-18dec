'use client'

import { useEffect, useState } from 'react'
import { X, ArrowLeft, ArrowRight } from 'lucide-react'

const photos = [
  { src: '/indian-travellers-kashmir.png', alt: 'AI-generated image of friends overlooking a Kashmir-inspired mountain valley', category: 'Together' },
  { src: '/kashmir.png', alt: 'Illustrative image of a boat on a Kashmir-inspired lake', category: 'Mountains' },
  { src: '/india-culture.png', alt: 'AI-generated image inspired by the ghats of Varanasi', category: 'Together' },
  { src: '/spiti.png', alt: 'Illustrative image of a winding road through a Spiti-inspired valley', category: 'Adventure' },
  { src: '/hero-mountains.png', alt: 'Illustrative image of a lake in the Himalayas', category: 'Mountains' },
  { src: '/andaman-islands.png', alt: 'AI-generated image of an Andaman-inspired island beach', category: 'Adventure' },
]

export function Gallery() {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<number | null>(null)
  const visible = photos.filter(photo => filter === 'All' || photo.category === filter)
  useEffect(() => {
    if (selected === null) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); if (event.key === 'ArrowRight') setSelected(i => i === null ? null : (i + 1) % visible.length); if (event.key === 'ArrowLeft') setSelected(i => i === null ? null : (i - 1 + visible.length) % visible.length) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, visible.length])
  return <><section className="gallery-hero"><div className="wrap"><span className="eyebrow light">THE WORLD, TOGETHER</span><h1>Collect moments.<br/><em>Not things.</em></h1><p>A little inspiration for the journeys and connections still to come.</p></div></section><section className="section wrap"><div className="section-heading"><div><span className="eyebrow">A WINDOW INTO THE WORLD</span><h2>Seen along the way.</h2></div><p>Inspirational imagery, including AI-generated images. These are not photos from our trips.</p></div><div className="gallery-filters" aria-label="Filter gallery">{['All', 'Together', 'Mountains', 'Adventure'].map(item => <button type="button" key={item} aria-pressed={filter === item} onClick={() => { setFilter(item); setSelected(null) }}>{item}</button>)}</div><div className="gallery-grid">{visible.map((photo, index) => <button type="button" className="gallery-item" key={photo.src} onClick={() => setSelected(index)} aria-label={`View image: ${photo.alt}`}><img src={photo.src} alt={photo.alt} loading="lazy"/><span>{photo.category} <ArrowRight size={17}/></span></button>)}</div></section>{selected !== null && <div className="gallery-modal" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setSelected(null)}><button className="gallery-close" onClick={() => setSelected(null)} aria-label="Close photo viewer"><X/></button><button className="gallery-prev" onClick={event => { event.stopPropagation(); setSelected((selected - 1 + visible.length) % visible.length) }} aria-label="Previous photo"><ArrowLeft/></button><figure onClick={event => event.stopPropagation()}><img src={visible[selected].src} alt={visible[selected].alt}/><figcaption>{visible[selected].alt}</figcaption></figure><button className="gallery-next" onClick={event => { event.stopPropagation(); setSelected((selected + 1) % visible.length) }} aria-label="Next photo"><ArrowRight/></button></div>}</>
}
