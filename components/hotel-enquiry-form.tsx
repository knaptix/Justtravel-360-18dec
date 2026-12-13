'use client'

import { useState } from 'react'
import { ArrowRight, MessageCircle } from 'lucide-react'

export function HotelEnquiryForm() {
  const [ready, setReady] = useState(false)
  const [checkIn, setCheckIn] = useState('')
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fields = [
      ['Name', form.get('name')],
      ['Phone', form.get('phone')],
      ['Email', form.get('email') || 'Not specified'],
      ['Destination', form.get('destination')],
      ['Check-in', form.get('checkIn')],
      ['Check-out', form.get('checkOut')],
      ['Rooms', form.get('rooms')],
      ['Adults', form.get('adults')],
      ['Children', form.get('children')],
      ['Hotel category', form.get('category')],
      ['Approximate budget', form.get('budget') || 'Not specified'],
      ['Additional requirements', form.get('requirements') || 'None'],
    ]
    const message = `Hello JustTravel360, please help me find a stay.\n${fields.map(([label, value]) => `${label}: ${value}`).join('\n')}`
    const url = `https://wa.me/918108801090?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setReady(true)
  }
  return <form className="jt-hotel-form" onSubmit={submit}>
    <div className="jt-hotel-form-heading"><span className="jt-eyebrow">HOTEL ENQUIRY</span><h3>Tell us about your stay.</h3><p>We&apos;ll help compare suitable options. No live availability is assumed.</p></div>
    <label>Your name<input name="name" autoComplete="name" required maxLength={80} placeholder="Full name"/></label>
    <div className="jt-form-row"><label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={25} placeholder="Your contact number"/></label><label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="Optional"/></label></div>
    <label>Destination<input name="destination" autoComplete="country-name" required maxLength={100} placeholder="City or region"/></label>
    <div className="jt-form-row"><label>Check-in<input type="date" name="checkIn" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} required/></label><label>Check-out<input type="date" name="checkOut" min={checkIn || undefined} required/></label></div>
    <div className="jt-form-row"><label>Rooms<input type="number" name="rooms" min="1" max="20" defaultValue="1" required/></label><label>Adults<input type="number" name="adults" min="1" max="30" defaultValue="2" required/></label><label>Children<input type="number" name="children" min="0" max="20" defaultValue="0" required/></label></div>
    <div className="jt-form-row"><label>Hotel category<select name="category" defaultValue="Any category"><option>Any category</option><option>Budget</option><option>Comfort</option><option>Premium</option><option>Resort</option></select></label><label>Approx. budget<input name="budget" maxLength={60} placeholder="Per night or total"/></label></div>
    <label>Additional requirements<textarea name="requirements" rows={3} maxLength={400} placeholder="Room preferences, meal plan, location…"/></label>
    <button type="submit" className="jt-button jt-button-teal"><MessageCircle size={17}/> Find my perfect stay <ArrowRight size={16}/></button>
    <p className="jt-form-consent">Your details open in a WhatsApp message to our travel team. You can review and send it there.</p>
    {ready && <p className="jt-form-status" role="status">Your enquiry is ready in WhatsApp. Please send the message to reach our team.</p>}
  </form>
}
