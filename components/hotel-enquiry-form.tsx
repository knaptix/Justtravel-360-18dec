'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, MessageCircle } from 'lucide-react'

const stepNames = ['Stay details', 'Room & guests', 'Your contact']
type FormValues = Record<string, FormDataEntryValue>

export function HotelEnquiryForm() {
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<FormValues>({})
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [ready, setReady] = useState(false)
  const [whatsappUrl, setWhatsappUrl] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const reduceMotion = useReducedMotion()
  const arrivalDate = checkIn || String(values.checkIn ?? '')
  const minCheckoutDate = arrivalDate ? new Date(new Date(`${arrivalDate}T00:00:00Z`).getTime() + 86_400_000).toISOString().slice(0, 10) : undefined

  function saveCurrentStep(validate = true) {
    if (!formRef.current) return false
    const currentFields = formRef.current.querySelector(`[data-step="${step}"]`)
    if (!currentFields) return false
    const invalidField = currentFields.querySelector<HTMLElement>(':invalid')
    const isValid = !invalidField
    if (!isValid && validate && (invalidField instanceof HTMLInputElement || invalidField instanceof HTMLSelectElement || invalidField instanceof HTMLTextAreaElement)) invalidField.reportValidity()
    setValues((current) => ({ ...current, ...Object.fromEntries(new FormData(formRef.current!).entries()) }))
    return !validate || isValid
  }

  function goForward() {
    if (saveCurrentStep()) {
      setIsTransitioning(true)
      setStep((current) => Math.min(current + 1, stepNames.length - 1))
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step < stepNames.length - 1) {
      goForward()
      return
    }
    if (!saveCurrentStep()) return
    const allValues = { ...values, ...Object.fromEntries(new FormData(event.currentTarget).entries()) }
    const fields = [
      ['Name', allValues.name], ['Phone', allValues.phone], ['Email', allValues.email || 'Not specified'],
      ['Destination', allValues.destination], ['Check-in', allValues.checkIn], ['Check-out', allValues.checkOut],
      ['Rooms', allValues.rooms], ['Adults', allValues.adults], ['Children', allValues.children],
      ['Hotel category', allValues.category], ['Approximate budget', allValues.budget || 'Not specified'],
      ['Additional requirements', allValues.requirements || 'None'],
    ]
    const message = `Hello JustTravel360, please help me find a stay.\n${fields.map(([label, value]) => `${label}: ${value}`).join('\n')}`
    const url = `https://wa.me/918108801090?text=${encodeURIComponent(message)}`
    setWhatsappUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
    setReady(true)
  }

  return <form ref={formRef} className="jt-hotel-form" onSubmit={submit}>
    <div className="jt-hotel-form-heading"><span className="jt-eyebrow">HOTEL ENQUIRY</span><h3>Tell us about your stay.</h3><p>We&apos;ll help compare suitable options. No live availability is assumed.</p></div>
    <ol className="jt-form-progress" aria-label="Enquiry progress">
      {stepNames.map((name, index) => <li key={name} aria-current={index === step ? 'step' : undefined} className={index < step ? 'is-complete' : undefined}><span>{index < step ? <Check size={14}/> : index + 1}</span><span>{name}</span></li>)}
    </ol>
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={step} className="jt-form-step" data-step={step} initial={reduceMotion ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }} onAnimationComplete={() => setIsTransitioning(false)}>
        <span className="sr-only" aria-live="polite">Step {step + 1} of {stepNames.length}: {stepNames[step]}</span>
        {step === 0 && <>
          <label>Destination<input name="destination" autoComplete="country-name" defaultValue={String(values.destination ?? '')} required maxLength={100} placeholder="City or region"/></label>
          <div className="jt-form-row"><label>Check-in<input type="date" name="checkIn" defaultValue={String(values.checkIn ?? '')} onChange={(event) => setCheckIn(event.target.value)} required/></label><label>Check-out<input type="date" name="checkOut" defaultValue={String(values.checkOut ?? '')} min={minCheckoutDate} required/></label></div>
        </>}
        {step === 1 && <>
          <div className="jt-form-row"><label>Rooms<input type="number" name="rooms" min="1" max="20" defaultValue={String(values.rooms ?? '1')} required/></label><label>Adults<input type="number" name="adults" min="1" max="30" defaultValue={String(values.adults ?? '2')} required/></label><label>Children<input type="number" name="children" min="0" max="20" defaultValue={String(values.children ?? '0')} required/></label></div>
          <div className="jt-form-row"><label>Hotel category<select name="category" defaultValue={String(values.category ?? 'Any category')}><option>Any category</option><option>Budget</option><option>Comfort</option><option>Premium</option><option>Resort</option></select></label><label>Approx. budget<input name="budget" defaultValue={String(values.budget ?? '')} maxLength={60} placeholder="Per night or total"/></label></div>
        </>}
        {step === 2 && <>
          <label>Your name<input name="name" autoComplete="name" defaultValue={String(values.name ?? '')} required maxLength={80} placeholder="Full name"/></label>
          <div className="jt-form-row"><label>Phone number<input name="phone" type="tel" autoComplete="tel" defaultValue={String(values.phone ?? '')} required maxLength={25} placeholder="Your contact number"/></label><label>Email address<input name="email" type="email" autoComplete="email" defaultValue={String(values.email ?? '')} maxLength={254} placeholder="Optional"/></label></div>
          <label>Additional requirements<textarea name="requirements" rows={3} defaultValue={String(values.requirements ?? '')} maxLength={400} placeholder="Room preferences, meal plan, location…"/></label>
        </>}
      </motion.div>
    </AnimatePresence>
    <div className="jt-form-actions">
      {step > 0 && <button type="button" className="jt-form-back" disabled={isTransitioning} onClick={() => { saveCurrentStep(false); setIsTransitioning(true); setStep((current) => current - 1) }}><ArrowLeft size={16}/> Back</button>}
      {step < stepNames.length - 1 ? <button type="button" className="jt-button jt-button-teal" onClick={goForward} disabled={isTransitioning}>Continue <ArrowRight size={16}/></button> : <button type="submit" className="jt-button jt-button-teal" disabled={ready || isTransitioning}><MessageCircle size={17}/> {ready ? 'Enquiry prepared' : 'Find my perfect stay'} <ArrowRight size={16}/></button>}
    </div>
    <p className="jt-form-consent">Your details open in a WhatsApp message to our travel team. You can review and send it there.</p>
    {ready && <p className="jt-form-status" role="status">Your enquiry is ready. <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp and send your message</a> to reach our team.</p>}
  </form>
}
