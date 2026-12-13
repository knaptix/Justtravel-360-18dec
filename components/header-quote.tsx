'use client'

import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'

const quotes = [
  'The best stories begin with a journey.',
  'Go somewhere that moves you.',
  'Collect moments, not miles.',
  'There is more to explore together.',
]

export function HeaderQuote() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const interval = window.setInterval(() => setIndex((current) => (current + 1) % quotes.length), 6000)
    return () => window.clearInterval(interval)
  }, [paused])

  return (
    <div className="header-quote">
      <span className="header-quote-label">A LITTLE INSPIRATION</span>
      <span className="header-quote-text">{quotes[index]}</span>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Resume rotating travel quotes' : 'Pause rotating travel quotes'} className="header-quote-toggle">
        {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
      </button>
    </div>
  )
}
