'use client'

import { useState } from 'react'
import { Send, Trash2, X } from 'lucide-react'

type Message = { role: 'user' | 'assistant'; content: string }
const greeting: Message = { role: 'assistant', content: "Hey there! Planning your next adventure? Tell me what kind of journey you're dreaming about, and I'll help you get started." }
const questions = ['Where can I travel next?', 'What trips are currently available?', 'How does the ₹4,999 booking option work?', 'Can I customise my trip?']
const whatsapp = 'https://wa.me/918108801090?text=Hello%20JustTravel360%2C%20I%27d%20like%20help%20planning%20a%20trip.'

export function TravelAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([greeting])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  async function send(text: string) {
    const content = text.trim()
    if (!content || loading) return
    const next: Message[] = [...messages, { role: 'user', content }]
    setMessages(next); setInput(''); setLoading(true)
    try {
      const response = await fetch('/api/travel-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.slice(-10) }) })
      if (!response.ok) throw new Error('Assistant unavailable')
      const data = await response.json()
      setMessages(current => [...current, { role: 'assistant', content: data.text }])
    } catch {
      setMessages(current => [...current, { role: 'assistant', content: 'Sorry, I can’t reply right now. Please chat with our travel team on WhatsApp for help.' }])
    } finally { setLoading(false) }
  }
  return <div className="assistant-widget">
    {open && <section className="assistant-panel" aria-label="Travel assistant"><div className="assistant-header"><div><span>JOURNEY DESK</span><h2>Your travel assistant</h2></div><div><button aria-label="Clear conversation" onClick={() => setMessages([greeting])} disabled={loading}><Trash2 size={18}/></button><button aria-label="Close travel assistant" onClick={() => setOpen(false)}><X size={20}/></button></div></div>
      <div className="assistant-messages" aria-live="polite">{messages.map((message, i) => <p key={i} className={`assistant-message ${message.role}`}>{message.content}</p>)}{loading && <p className="assistant-message">Thinking…</p>}</div>
      {messages.length === 1 && <div className="assistant-questions"><span>QUICK QUESTIONS</span><div>{questions.map(q => <button key={q} onClick={() => send(q)}>{q}</button>)}</div></div>}
      <form className="assistant-form" onSubmit={e => { e.preventDefault(); send(input) }}><label className="sr-only" htmlFor="assistant-input">Ask about your journey</label><input id="assistant-input" value={input} onChange={e => setInput(e.target.value)} maxLength={1000} placeholder="Ask about your next journey..."/><button type="submit" disabled={loading || !input.trim()} aria-label="Send message"><Send size={18}/></button></form><a className="assistant-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer"><img className="assistant-whatsapp-icon" src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/whatsapp%20%281%29-ydKPfja5tSBa1VFukUvBctgELwdeld.png" alt="" aria-hidden="true" width={22} height={22}/> Chat with the travel team ↗</a></section>}
    <button className="assistant-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close travel assistant' : 'Open travel assistant'} aria-expanded={open}>{open ? <X size={23}/> : <img className="assistant-toggle-whatsapp" src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/whatsapp%20%281%29-AGTPiGxdANFuDCFAAhHfSuDmlHAk2J.png" alt="" aria-hidden="true" width={58} height={58}/>}</button>
  </div>
}
