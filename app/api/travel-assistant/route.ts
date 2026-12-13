import { generateText } from 'ai'
import { getTrips } from '@/lib/cms'

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') || 0) > 20000) return new Response('Request too large', { status: 413 })
  let body: unknown
  try { body = await request.json() } catch { return new Response('Invalid request', { status: 400 }) }
  const messages = (body as { messages?: unknown })?.messages
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 10 || messages.some(m => !m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || m.content.length > 1000)) return new Response('Invalid messages', { status: 400 })
  try {
    const trips = await getTrips()
    const catalogue = trips.map(t => ({ title: t.data.title, destination: t.data.location, duration: t.data.duration, description: t.data.description, itinerary: t.data.itinerary, link: `/trips/${t.slug}` }))
    const { text } = await generateText({ model: 'openai/gpt-4.1-mini', instructions: `You are the friendly JustTravel360 travel assistant. Answer concisely using only the supplied trip catalogue. Itineraries are examples, not confirmed departures. Never promise availability, prices, inclusions or payment terms. The ₹4,999 advance applies only to eligible trips and must be confirmed with the team. Encourage users to contact the travel team on WhatsApp at +91 7039673096 for personalised quotes and details. Catalogue: ${JSON.stringify(catalogue)}`, messages: messages.map(({ role, content }) => ({ role, content })), maxOutputTokens: 350 })
    return Response.json({ text })
  } catch { return Response.json({ error: 'Assistant temporarily unavailable' }, { status: 503 }) }
}
