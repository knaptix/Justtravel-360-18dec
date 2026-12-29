import type { ReactNode } from 'react'
import { BedDouble, CalendarDays, ChevronDown, Compass, FileText } from 'lucide-react'

type SourceItineraryProps = { text?: string; summary?: string }
type Section = { heading: string; content: string[]; day: boolean }

const dayStart = /^[^\p{L}\p{N}]*day\s*\d+\b/iu
const detailStart = /^(?:[^\p{L}\p{N}]*(?:(?:tour|package)\s+)?(?:inclusions?|exclusions?)\b|(?:payment|cancellation)\s+polic(?:y|ies)\b|important\s+(?:notes?|information)\b|accommodation\s+details\b)/iu
const bulletLine = /^[•]\s*/u
const activityStart = /^[➤•]/u
const subheadingLine = /^\*\*[^*]+\*\*$/u
const stayStart = /^\*\*overnight\b/iu

function parseSource(text: string): Section[] {
  const sections: Section[] = []
  let current: Section = { heading: 'Trip overview', content: [], day: false }
  for (const paragraph of text.split(/\n{2,}/)) {
    const trimmed = paragraph.trim()
    if (!trimmed) continue
    if (dayStart.test(trimmed) || detailStart.test(trimmed)) {
      if (current.content.length || current.day) sections.push(current)
      const [heading, ...rest] = trimmed.split('\n')
      current = { heading, content: rest.length ? [rest.join('\n')] : [], day: dayStart.test(trimmed) }
    } else current.content.push(trimmed)
  }
  if (current.content.length || current.day) sections.push(current)
  return sections
}

function cleanHeading(heading: string) {
  return heading.replace(/^[^\p{L}\p{N}]+/u, '').trim()
}

function richText(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, index) => (
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : part
  ))
}

function ItineraryText({ paragraphs }: { paragraphs: string[] }) {
  return <>{paragraphs.map((paragraph, index) => {
    const lines = paragraph.split('\n').map(line => line.trim()).filter(Boolean)
    if (lines.length > 0 && lines.every(line => bulletLine.test(line))) {
      return <ul className="journey-bullets" key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}>{richText(line.replace(bulletLine, ''))}</li>)}</ul>
    }
    if (subheadingLine.test(paragraph)) return <h4 className="journey-subheading" key={index}>{richText(paragraph)}</h4>
    if (stayStart.test(paragraph)) return <p className="journey-stay" key={index}><BedDouble size={17} aria-hidden="true"/><span>{richText(paragraph)}</span></p>
    return <p className={activityStart.test(paragraph) ? 'journey-activity' : 'journey-paragraph'} key={index}>{richText(paragraph)}</p>
  })}</>
}

function DayCard({ section, index }: { section: Section; index: number }) {
  const heading = cleanHeading(section.heading)
  const match = heading.match(/^(day\s*\d+)\s*[:—–-]?\s*(.*)$/i)
  return <li className="journey-day">
    <div className="journey-marker" aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span></div>
    <details className="journey-day-card" open={index === 0}>
      <summary><span className="journey-day-title"><span className="journey-day-label">{match?.[1] || 'YOUR JOURNEY'}</span><strong>{match?.[2] || heading}</strong></span><span className="journey-expand"><ChevronDown size={20}/></span></summary>
      <div className="journey-day-content"><ItineraryText paragraphs={section.content}/></div>
    </details>
  </li>
}

export function SourceItinerary({ text, summary }: SourceItineraryProps) {
  const sections = text ? parseSource(text) : []
  let days = sections.filter(section => section.day)
  if (!days.length && summary) days = summary.split('\n').filter(Boolean).map(line => {
    const [heading, ...rest] = line.split(' — ')
    return { heading, content: rest.length ? [rest.join(' — ')] : [], day: true }
  })
  const notes = sections.filter(section => !section.day)
  return <div className="journey-itinerary">
    <div className="journey-notice"><Compass size={20} aria-hidden="true"/><p>{text ? 'This itinerary comes from a sample quotation. Dates, prices, inclusions and availability may have changed; confirm all details with our team.' : 'This is a sample summary. Ask our team for the full itinerary and current details.'}</p></div>
    {days.length > 0 ? <><div className="journey-timeline-heading"><CalendarDays size={17}/><span>YOUR DAY-BY-DAY JOURNEY</span><span>{days.length} {days.length === 1 ? 'STOP' : 'STOPS'}</span></div><ol className="journey-timeline">{days.map((section, index) => <DayCard key={`${section.heading}-${index}`} section={section} index={index}/>)}</ol></> : <p>Ask our travel team for a personalised itinerary for this journey.</p>}
    {notes.length > 0 && <div className="journey-source"><div className="journey-source-heading"><FileText size={18}/><span>THE FINER DETAILS</span></div><p>Explore the original sample quotation and its additional notes.</p>{notes.map((section, index) => <details className="journey-note" key={`${section.heading}-${index}`}><summary><strong>{cleanHeading(section.heading)}</strong><ChevronDown size={18}/></summary><div><ItineraryText paragraphs={section.content}/></div></details>)}</div>}
  </div>
}
