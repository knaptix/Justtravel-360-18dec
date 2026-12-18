'use client'

import { useState } from 'react'
import { ArrowRight, MessageCircle } from 'lucide-react'

const whatsappNumber = '917039673096'

export function TravelEnquiryForm({ initialDestination = '', initialTravelWindow = '' }: { initialDestination?: string; initialTravelWindow?: string } = {}) {
  const [whatsappUrl, setWhatsappUrl] = useState('')

  function submitEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const details = [
      ['Full name', form.get('fullName')],
      ['Mobile number', form.get('mobileNumber')],
      ['Email address', form.get('emailAddress') || 'Not provided'],
      ['Destination', form.get('destination')],
      ['Travel date', form.get('travelDate')],
      ['Number of travellers', form.get('travellers')],
      ['Budget range', form.get('budgetRange') || 'Not decided'],
    ]
    const message = `Hello JustTravel360! I would like help planning a trip.\n${details.map(([label, value]) => `${label}: ${value}`).join('\n')}`
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    setWhatsappUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="jt-travel-enquiry-card">
      <header className="jt-travel-enquiry-heading">
        <span className="eyebrow">JUSTTRAVEL360 · TRAVEL ENQUIRY</span>
        <h2 id="travel-enquiry-heading">Let&apos;s Plan Your Next Trip!</h2>
        <p>Share your travel details and let us plan your perfect getaway.</p>
      </header>
      <form className="jt-travel-enquiry-form" onSubmit={submitEnquiry}>
        <div className="jt-travel-enquiry-fields">
          <label htmlFor="travel-full-name"><span>Full Name <span aria-hidden="true">*</span></span>
            <input id="travel-full-name" name="fullName" type="text" autoComplete="name" required maxLength={80} placeholder="Your full name" />
          </label>
          <label htmlFor="travel-mobile-number"><span>Mobile Number <span aria-hidden="true">*</span></span>
            <input id="travel-mobile-number" name="mobileNumber" type="tel" autoComplete="tel" required maxLength={25} placeholder="Your contact number" />
          </label>
          <label htmlFor="travel-email-address"><span>Email Address</span>
            <input id="travel-email-address" name="emailAddress" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" />
          </label>
          <label htmlFor="travel-destination"><span>Destination <span aria-hidden="true">*</span></span>
            <input id="travel-destination" name="destination" type="text" defaultValue={initialDestination} required maxLength={120} placeholder="Where would you like to go?" />
          </label>
          <label htmlFor="travel-date"><span>Travel Month or Dates <span aria-hidden="true">*</span></span>
            <input id="travel-date" name="travelDate" type="text" defaultValue={initialTravelWindow} required maxLength={80} placeholder="Month, date range or flexible" />
          </label>
          <label htmlFor="travel-travellers"><span>Number of Travellers <span aria-hidden="true">*</span></span>
            <input id="travel-travellers" name="travellers" type="number" min="1" max="30" defaultValue="2" required />
          </label>
          <label className="jt-travel-enquiry-budget" htmlFor="travel-budget-range"><span>Budget Range</span>
            <select id="travel-budget-range" name="budgetRange" defaultValue="">
              <option value="">Select a range (optional)</option>
              <option value="Under ₹50,000">Under ₹50,000</option>
              <option value="₹50,000–₹1,00,000">₹50,000–₹1,00,000</option>
              <option value="₹1,00,000–₹2,00,000">₹1,00,000–₹2,00,000</option>
              <option value="₹2,00,000+">₹2,00,000+</option>
              <option value="Flexible">Flexible</option>
            </select>
          </label>
        </div>
        <button className="btn btn-primary jt-travel-enquiry-submit" type="submit">
          <MessageCircle aria-hidden="true" size={18} /> Submit Enquiry <ArrowRight aria-hidden="true" size={17} />
        </button>
        <p className="jt-travel-enquiry-note">Your details will be added to a WhatsApp message. Review and send it there to reach our travel team.</p>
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
