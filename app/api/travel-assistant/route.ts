import { generateText } from 'ai'
import { getTrips } from '@/lib/cms'

type TripSummary = { title: string; destination: string; duration: string }

function fallbackAnswer(question: string, trips: TripSummary[]) {
  const normalizedQuestion = question.toLowerCase()

  if (/custom|personaliz|personalis|tailor/.test(normalizedQuestion)) {
    return 'Our team can help tailor a trip to your preferences. Please confirm options and availability with us on WhatsApp at +91 8108801090.'
  }

  if (/4,?999|advance|deposit|booking option/.test(normalizedQuestion)) {
    return 'The ₹4,999 advance is available only on eligible trips. Please confirm eligibility, payment terms, and inclusions with our team on WhatsApp at +91 8108801090.'
  }

  if (/where|destination|place|travel next|available|trips?|packages?|departures?/.test(normalizedQuestion)) {
    if (!trips.length) return 'I can’t access the published trip list right now. Please contact our team on WhatsApp at +91 8108801090 for current options.'
    const tripList = trips.slice(0, 6).map(trip => `${trip.title} — ${trip.destination} (${trip.duration})`).join(' · ')
    return `Here are some published trips: ${tripList}. For live availability and personalised quotes, contact our team on WhatsApp at +91 8108801090.`
  }

  return 'I can help with published trips, booking details, and customisation. For a personalised answer, please contact our team on WhatsApp at +91 8108801090.'
}

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') || 0) > 20000) return new Response('Request too large', { status: 413 })
  let body: unknown
  try { body = await request.json() } catch { return new Response('Invalid request', { status: 400 }) }
  const messages = (body as { messages?: unknown })?.messages
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 10 || messages.some(m => !m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || m.content.length > 1000)) return new Response('Invalid messages', { status: 400 })
  const latestQuestion = messages[messages.length - 1]?.content ?? ''
  let trips: TripSummary[] = []
  let catalogue: Array<TripSummary & { description: string; itinerary: unknown; link: string }> = []

  try {
    const entries = await getTrips()
    catalogue = entries.map(trip => ({
      title: trip.data.title,
      destination: trip.data.location,
      duration: trip.data.duration,
      description: trip.data.description,
      itinerary: trip.data.itinerary,
      link: `/trips/${trip.slug}`,
    }))
    trips = catalogue.map(({ title, destination, duration }) => ({ title, destination, duration }))
  } catch {
    trips = []
    catalogue = []
  }

  try {
    const { text } = await generateText({
      model: 'openai/gpt-4.1-mini',
      instructions: `You are the friendly JustTravel360 travel assistant. Answer concisely using only the supplied trip catalogue. Itineraries are examples, not confirmed departures. Never promise availability, prices, inclusions or payment terms. The ₹4,999 advance applies only to eligible trips and must be confirmed with the team. Encourage users to contact the travel team on WhatsApp at +91 8108801090 for personalised quotes and details. Catalogue: ${JSON.stringify(catalogue)}`,
      messages: messages.map(({ role, content }) => ({ role, content })),
      maxOutputTokens: 350,
    })
    return Response.json({ text: text.trim() || fallbackAnswer(latestQuestion, trips) })
  } catch {
    return Response.json({ text: fallbackAnswer(latestQuestion, trips), fallback: true })
  }
}
