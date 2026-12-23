'use client'

import { useState } from 'react'
import { ArrowRight, MessageCircle } from 'lucide-react'

const whatsappNumber = '917039673096'

type TravelEnquiryFormProps = { initialDestination?: string; initialTravelWindow?: string }

export function TravelEnquiryForm({ initialDestination = '', initialTravelWindow = '' }: TravelEnquiryFormProps = {}) {
  const [whatsappUrl, setWhatsappUrl] = useState('')

  function submitEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const message = [
      'Hello JustTravel360! I would like help planning a trip.',
      `Name: ${form.get('fullName')}`,
      `Phone: ${form.get('mobileNumber')}`,
      `Message: ${form.get('message')}`,
    ].join('\n')
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    setWhatsappUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const suggestedMessage = [initialDestination, initialTravelWindow].filter(Boolean).join(' · ')

  return (
    <div className="jt-travel-enquiry-card">
      <header className="jt-travel-enquiry-heading">
        <span className="eyebrow">JUSTTRAVEL360 · TRAVEL ENQUIRY</span>
        <h2 id="travel-enquiry-heading">Let&apos;s Plan Your Next Trip!</h2>
        <p>Share a few details and let us plan your perfect getaway.</p>
      </header>
      <form className="jt-travel-enquiry-form" onSubmit={submitEnquiry}>
        <div className="jt-travel-enquiry-fields">
          <label htmlFor="travel-full-name"><span>Your Name <span aria-hidden="true">*</span></span>
            <input id="travel-full-name" name="fullName" type="text" autoComplete="name" required maxLength={80} placeholder="Your full name" />
          </label>
          <label htmlFor="travel-mobile-number"><span>Customer Phone Number <span aria-hidden="true">*</span></span>
            <input id="travel-mobile-number" name="mobileNumber" type="tel" autoComplete="tel" required maxLength={25} placeholder="Your contact number" />
          </label>
          <label className="jt-travel-enquiry-message" htmlFor="travel-message"><span>Short Message <span aria-hidden="true">*</span></span>
            <textarea id="travel-message" name="message" rows={4} required maxLength={400} defaultValue={suggestedMessage} placeholder="Tell us a little about the trip you have in mind" />
          </label>
        </div>
        <button className="btn btn-primary jt-travel-enquiry-submit" type="submit">
          <MessageCircle aria-hidden="true" size={18} /> Submit Enquiry <ArrowRight aria-hidden="true" size={17} />
        </button>
        <p className="jt-travel-enquiry-note">Your message opens in WhatsApp. Review and send it there to reach our travel team.</p>
        {whatsappUrl && (
          <div className="jt-travel-enquiry-success" role="status" aria-live="polite">
            <p>Thank you! Our travel expert will contact you shortly.</p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp and send your enquiry <ArrowRight aria-hidden="true" size={15} /></a>
          </div>
        )}
      </form>
    </div>
  )
}
