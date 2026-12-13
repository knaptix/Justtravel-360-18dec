'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, MessageCircle, X } from 'lucide-react'

export function EnquiryButton({ children, destination = '', className = 'btn btn-primary', autoOpenDelay, hideTrigger = false }: { children: React.ReactNode; destination?: string; className?: string; autoOpenDelay?: number; hideTrigger?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const [whatsappUrl, setWhatsappUrl] = useState('')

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
      'Hello JustTravel360! I would like a customised trip quote.',
      `Name: ${form.get('name')}`,
      `Phone: ${form.get('phone')}`,
      `Destination: ${form.get('destination')}`,
      `Travel dates: ${form.get('dates') || 'Flexible'}`,
      `Travellers: ${form.get('travellers')}`,
      `Trip ideas: ${form.get('ideas') || 'Please help me plan'}`,
    ].join('\n')
    const url = `https://wa.me/917039673096?text=${encodeURIComponent(message)}`
    setWhatsappUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function openDialog() {
    setWhatsappUrl('')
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
            <label>Where to?<input name="destination" defaultValue={destination} maxLength={100} required placeholder="Your dream destination" /></label>
            <label>When are you thinking?<input name="dates" maxLength={100} placeholder="Dates or flexible" /></label>
            <label>Number of travellers<input name="travellers" type="number" min="1" max="30" defaultValue="2" required /></label>
            <label>Anything else? (optional)<input name="ideas" maxLength={300} placeholder="Your ideas, budget or interests" /></label>
          </div>
          <button type="submit" className="btn btn-primary enquiry-submit"><MessageCircle size={18}/> Continue to WhatsApp <ArrowRight size={17}/></button>
          <p className="enquiry-privacy">Your details will be included in a WhatsApp message. Please send it there to submit your enquiry.</p>
          {whatsappUrl && <p className="enquiry-ready" role="status">Your message is ready. <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp</a> and send it to our team.</p>}
        </form>
      </div>
    </dialog>
  </>
}
