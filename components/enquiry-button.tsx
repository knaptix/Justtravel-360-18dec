'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, MessageCircle, X } from 'lucide-react'

const holidayTypes = ['Family Holiday', 'Honeymoon', 'Fixed Departure', 'Domestic Holiday', 'International Holiday', 'Customised Holiday'] as const

export function EnquiryButton({ children, destination = '', holidayType, enquiryContext, className = 'btn btn-primary', autoOpenDelay, hideTrigger = false, whatsappNumber = '917039673096' }: { children: React.ReactNode; destination?: string; holidayType?: string; enquiryContext?: string; className?: string; autoOpenDelay?: number; hideTrigger?: boolean; whatsappNumber?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const [whatsappUrl, setWhatsappUrl] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const selectedHolidayType = holidayType && holidayTypes.includes(holidayType as (typeof holidayTypes)[number]) ? holidayType : holidayTypes.includes(destination as (typeof holidayTypes)[number]) ? destination : 'Customised Holiday'

  useEffect(() => {
    if (autoOpenDelay === undefined) return
    let timer: ReturnType<typeof setTimeout>
    function openWhenAvailable() {
      if (document.hidden || document.querySelector('dialog[open]')) {
        timer = setTimeout(openWhenAvailable, 1000)
        return
      }
      dialogRef.current?.showModal()
    }
    timer = setTimeout(openWhenAvailable, autoOpenDelay)
    return () => clearTimeout(timer)
  }, [autoOpenDelay])

  function submitEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const message = [
      `Hello JustTravel360! I would like help with ${enquiryContext || 'a customised trip quote'}.`,
      `Name: ${form.get('name')}`,
      `Phone: ${form.get('phone')}`,
      `Email: ${form.get('email') || 'Not specified'}`,
      `Holiday type: ${form.get('holidayType')}`,
      `Destination: ${form.get('destination')}`,
      `Departure city: ${form.get('departureCity') || 'Not specified'}`,
      `Travel dates: ${form.get('dates') || 'Flexible'}`,
      `Adults: ${form.get('adults')}`,
      `Children: ${form.get('children')}`,
      `Approximate budget: ${form.get('budget') || 'Not specified'}`,
      `Additional requirements: ${form.get('ideas') || 'None'}`,
    ].join('\n')
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    setWhatsappUrl(url)
    setSubmitted(true)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function openDialog() {
    setWhatsappUrl('')
    setSubmitted(false)
    dialogRef.current?.showModal()
  }

  return <>
    {!hideTrigger && <button type="button" className={className} onClick={openDialog}>{children}</button>}
    <dialog ref={dialogRef} className="enquiry-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <div className="enquiry-modal">
        <div className="enquiry-modal-intro">
          <span className="enquiry-kicker">YOUR TRIP, YOUR WAY</span>
          <h2 id={titleId}>Let&apos;s make it <em>yours.</em></h2>
          <p id={descriptionId}>Tell us a little about your dream trip and our team can help shape the details.</p>
        </div>
        <button type="button" className="enquiry-close" aria-label="Close enquiry form" onClick={() => dialogRef.current?.close()}><X size={22}/></button>
        <form className="enquiry-form" onSubmit={submitEnquiry}>
          <div className="enquiry-fields">
            <label>Your name<input name="name" autoComplete="name" maxLength={80} required placeholder="How should we call you?" /></label>
            <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={25} required placeholder="Your contact number" /></label>
            <label>Email address (optional)<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" /></label>
            <label>Holiday type<select name="holidayType" defaultValue={selectedHolidayType}><option>Family Holiday</option><option>Honeymoon</option><option>Fixed Departure</option><option>Domestic Holiday</option><option>International Holiday</option><option>Customised Holiday</option></select></label>
            <label>Destination<input name="destination" defaultValue={destination} maxLength={100} required placeholder="Your dream destination" /></label>
            <label>Departure city<input name="departureCity" maxLength={100} placeholder="City you’ll travel from" /></label>
            <label>Travel dates<input name="dates" maxLength={100} placeholder="Dates or flexible" /></label>
            <label>Adults<input name="adults" type="number" min="1" max="30" defaultValue="2" required /></label>
            <label>Children<input name="children" type="number" min="0" max="20" defaultValue="0" required /></label>
            <label>Approximate budget<input name="budget" maxLength={60} placeholder="Per person or total" /></label>
            <label>Additional requirements<input name="ideas" maxLength={300} placeholder="Interests, rooms or other needs" /></label>
          </div>
          <button type="submit" className="btn btn-primary enquiry-submit" disabled={submitted}><MessageCircle size={18}/> {submitted ? 'Enquiry prepared' : 'Continue to WhatsApp'} <ArrowRight size={17}/></button>
          <p className="enquiry-privacy">Your details will be included in a WhatsApp message. Please send it there to submit your enquiry.</p>
          {whatsappUrl && <p className="enquiry-ready" role="status">Your message is ready. <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp</a> and send it to our team.</p>}
        </form>
      </div>
    </dialog>
  </>
}
