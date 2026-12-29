import Link from 'next/link'
import { EnquiryButton } from '@/components/enquiry-button'
import { TravelEnquiryForm } from '@/components/travel-enquiry-form'
import { ArrowRight, Compass, CreditCard, HeartHandshake, MapPin, MessageCircle, Phone, RotateCcw, Sparkles } from 'lucide-react'

const whatsapp = 'https://wa.me/918108801090'
const policies = [
  { slug: 'terms', title: 'Terms & Conditions', description: 'The information that applies when you enquire about or arrange a journey with JustTravel360.' },
  { slug: 'privacy', title: 'Privacy Policy', description: 'How personal information is used to plan, arrange and support your journey.' },
  { slug: 'booking', title: 'Booking & Payment', description: 'How quotes, confirmations, payment schedules and travel documents work.' },
  { slug: 'cancellation', title: 'Cancellation & Refunds', description: 'How to request a cancellation and understand the applicable charges and refund process.' },
  { slug: 'rescheduling', title: 'Rescheduling', description: 'Information to request when your plans change.' },
  { slug: 'disclaimer', title: 'Disclaimer', description: 'Important information about sample itineraries and availability.' },
  { slug: 'cookies', title: 'Cookie Policy', description: 'Information about cookies and similar technologies.' },
]
type PolicySection = { heading: string; paragraphs: string[]; points?: string[] }
const policyDocuments: Record<string, { summary: string; sections: PolicySection[] }> = {
  terms: {
    summary: 'These terms explain how travel enquiries, quotes and arrangements are handled. Your written itinerary, quote, invoice and booking confirmation contain the trip-specific details and any supplier conditions that apply. Please read those documents before paying or confirming.',
    sections: [
      { heading: '1. Enquiries, quotes and website information', paragraphs: ['Browsing the website or sending an enquiry does not create a booking. Sample itineraries, destination information, photographs and indicative prices are for planning inspiration and may change. Availability, inclusions, dates and final prices are confirmed only in a written quote or booking confirmation.', 'Unless a quote states otherwise, an offer is subject to availability and may expire or change before the stated deadline. Ask us to confirm taxes, service charges, currency, room category, transfers, meals, activities and exclusions before you accept.'] },
      { heading: '2. Making a booking', paragraphs: ['A booking is requested when you approve the final itinerary and provide the details needed for the arrangements. It is confirmed only when JustTravel360 sends written confirmation and any required initial payment has been received and acknowledged. Do not treat an enquiry, verbal discussion or payment screenshot by itself as confirmation.', 'The lead traveller should check that all names, dates, destinations, room arrangements and requested services are correct on the confirmation and tell us promptly about errors. The lead traveller is responsible for sharing relevant information with everyone travelling under the booking.'] },
      { heading: '3. Travel suppliers and service delivery', paragraphs: ['Flights, hotels, transport, tours and other travel services may be provided by independent suppliers. Their availability, safety requirements, terms of carriage, check-in rules and cancellation conditions may apply in addition to these terms. We will share the supplier terms made available to us for your arrangements; please review them before confirming.', 'We coordinate the services described in your written booking documents but cannot guarantee a supplier will not change or interrupt a service. If a supplier changes an arrangement, contact us as soon as possible so we can explain the available options.'] },
      { heading: '4. Traveller responsibilities', paragraphs: ['Each traveller is responsible for having valid passports, visas, permits, vaccinations and other entry documents for every destination and transit point, and for meeting check-in, health, age and conduct requirements. Requirements can change; confirm them with the relevant official authorities before departure.', 'Tell us before confirmation about accessibility needs, dietary requirements, medical considerations or other requests that may affect the arrangements. Requests are subject to supplier confirmation and cannot be guaranteed unless included in the written booking confirmation. We strongly recommend suitable travel insurance.'] },
      { heading: '5. Changes, interruptions and events outside our control', paragraphs: ['If you request a change, we will check availability and any fare difference, supplier fee, administrative charge or other cost before proceeding. A change is not effective until confirmed in writing. Events outside a traveller’s or supplier’s reasonable control may affect travel; the relevant supplier rules and applicable law determine the available remedies. Contact us promptly for assistance.'] },
      { heading: '6. Responsibility and applicable rights', paragraphs: ['Nothing in these terms removes rights or remedies that cannot lawfully be excluded. Responsibility for a particular travel service may depend on who supplies it, the booking documents and applicable law. Where a concern arises, notify us promptly with the booking reference and supporting details so we can help direct it to the appropriate supplier.', 'These terms should be read together with the specific quote, invoice, confirmation and supplier conditions for your trip. If documents conflict, contact us for written clarification before paying.'] },
      { heading: '7. Contact', paragraphs: ['For questions about these terms or a current booking, contact JustTravel360 at justtravelthreesixty@gmail.com or +91 8108801090. Include your traveller name, destination and booking reference where available.'] },
    ],
  },
  privacy: {
    summary: 'JustTravel360 uses personal information to respond to travel enquiries, prepare itineraries, coordinate requested services and provide support. This page describes the main categories of information and how they may be used. The exact information needed depends on the services you request.',
    sections: [
      { heading: '1. Information we may receive', paragraphs: ['Depending on your enquiry or booking, we may receive your name and contact details; destination, dates, traveller count and preferences; communications with our team; and booking information needed to arrange services. If a supplier or authority requires it for a specific service, we may need traveller identity or travel-document details. Please share sensitive document details only when they are necessary and through a channel our team has confirmed for that purpose.', 'Payment providers may process payment details when you pay through a provider’s approved channel. Do not send us card PINs, CVVs, one-time passwords or banking passwords. We do not ask you to disclose those security credentials in a message.'] },
      { heading: '2. How information is used', paragraphs: ['We use relevant information to answer your questions, prepare or revise quotes, make and manage travel arrangements, communicate changes, provide customer support, process or reconcile payments through the applicable provider, handle complaints, and meet legal or accounting obligations. We may also use enquiry details to follow up on the trip you asked us about.'] },
      { heading: '3. When information is shared', paragraphs: ['We share only information relevant to the requested purpose with the travel suppliers and service providers involved in your arrangements, such as accommodation, transport, activity, airline, payment or booking-support providers. We may also disclose information where required by law or where needed to address a dispute, protect a person’s safety or prevent misuse.', 'Travel services can involve suppliers in other countries. Where information needs to cross borders to arrange your trip, the supplier’s own privacy practices and applicable legal requirements may also apply. Ask us if you need more information about a particular provider.'] },
      { heading: '4. Retention and security', paragraphs: ['We keep information for as long as it is reasonably needed for the purpose it was collected, to manage a booking or enquiry, to meet applicable record-keeping obligations, or to resolve disputes. Retention periods can vary by record type and supplier requirements.', 'We take reasonable steps intended to protect information, but no method of electronic transmission or storage can be guaranteed completely secure. Please avoid sending unnecessary sensitive information and tell us promptly if you believe your information has been sent to the wrong place.'] },
      { heading: '5. Your choices and requests', paragraphs: ['You may contact us to ask what personal information you have provided, request correction of inaccurate details, withdraw a request or ask about deletion where applicable law allows. Some information may need to be retained to complete a booking, meet legal obligations or resolve a claim. We may need to verify your identity before acting on a request.'] },
      { heading: '6. Cookies and third-party services', paragraphs: ['The website or embedded third-party services may use cookies or similar technologies for site functions, preferences, security or analytics. You can manage cookies through your browser settings; disabling them may affect some site features. Third-party websites and services are governed by their own privacy notices.'] },
      { heading: '7. Children and contact', paragraphs: ['A parent or legal guardian should provide information for a traveller who is a child and should contact us if they believe a child’s information has been provided without appropriate permission. For privacy questions or requests, email justtravelthreesixty@gmail.com or call +91 8108801090.'] },
    ],
  },
  booking: {
    summary: 'A travel enquiry is not a confirmed reservation. The trip-specific written quote and confirmation are the documents to rely on for the itinerary, total price, payment stages, inclusions, exclusions and supplier conditions.',
    sections: [
      { heading: '1. Enquiry and personalised quote', paragraphs: ['Share your preferred destination, travel dates, number of travellers, room needs and budget so our team can prepare options. An itinerary shown on the website is an example until we confirm it for your dates. Before accepting a quote, check the travel dates, traveller names, room type, meal plan, transport, activities, taxes, fees, exclusions, currency and quote validity period.'] },
      { heading: '2. Confirmation and deposits', paragraphs: ['A booking is confirmed only after you approve the final written itinerary, complete the required payment through the channel specified by our team and receive written confirmation. Some eligible trips may offer an advance such as ₹4,999 per traveller; this is not universal. The quote or invoice will state whether an advance applies, how it is credited, the balance due date and any payment conditions.', 'Do not assume a service is reserved while you are reviewing a quote. Supplier inventory can change until the booking is confirmed. Ask us to reconfirm availability and price if the quote has expired or your details have changed.'] },
      { heading: '3. Payments and receipts', paragraphs: ['Pay only using a payment method and account confirmed in writing by JustTravel360 for your booking. The payment schedule, currency, due dates, accepted methods and any applicable charges should appear in your quote or invoice. Keep the payment receipt and booking reference, and ask us to acknowledge receipt if a confirmation is not received.', 'Online payment processing is not currently available on this website. Do not enter payment details into this site or send card PINs, CVVs, OTPs or banking passwords over email, messaging or social media. If you receive unexpected payment instructions, verify them with our team using the contact details on this website before paying.'] },
      { heading: '4. Traveller details and documents', paragraphs: ['Provide traveller names exactly as they appear on the relevant travel documents. Review all details before confirming, since corrections can be restricted or charged by suppliers. Each traveller is responsible for checking passport validity, visa and entry requirements, transit rules, health requirements, check-in deadlines and any required permits with official authorities. We can share general assistance but cannot guarantee a visa or entry decision.'] },
      { heading: '5. Changes, taxes and supplier terms', paragraphs: ['After confirmation, requests to change names, dates, services or traveller numbers are subject to availability and may involve supplier fees, fare differences or additional costs. We will communicate known costs before asking you to approve a change. Supplier terms for flights, accommodation, transfers and activities form part of the trip arrangements and may have separate deadlines or restrictions.'] },
      { heading: '6. Support and records', paragraphs: ['Keep your quote, invoice, payment receipts, booking confirmation and supplier vouchers together. Contact justtravelthreesixty@gmail.com or +91 8108801090 for booking questions. Include your lead traveller name and booking reference so we can locate the relevant details.'] },
    ],
  },
  cancellation: {
    summary: 'Cancellation charges and refund eligibility are trip-specific. They depend on when the request is received, the services booked and the conditions imposed by each supplier. Your written quote and confirmation should set out the applicable cancellation terms before you pay.',
    sections: [
      { heading: '1. How to request a cancellation', paragraphs: ['Send a cancellation request in writing to justtravelthreesixty@gmail.com or contact our team at +91 8108801090. Include the lead traveller name, booking reference, affected travellers and services, and the requested cancellation date. A request is not processed until we acknowledge it in writing. Cancellation deadlines may use the supplier’s local time and can differ by service.'] },
      { heading: '2. Charges and non-refundable amounts', paragraphs: ['The applicable quote or booking confirmation should state the cancellation schedule and any non-refundable deposit, ticket, service or supplier charge. Charges may increase as departure approaches and can differ between flights, hotels, transfers and activities. If the documents do not make a charge clear, ask us for a written breakdown before confirming or paying.', 'A refund, if due, is generally limited to amounts actually recoverable from the relevant suppliers after permitted charges and amounts already used are accounted for. Some services or fares may be non-refundable or may allow only a credit or change. These conditions are set by the supplier and applicable law; we do not promise a particular refund amount unless it is confirmed in writing.'] },
      { heading: '3. Refund process', paragraphs: ['Once we receive your request, we will check the booking terms with the relevant providers and explain the known deductions and next steps. Where a refund is approved, it will be returned through the original payment route where practicable, or another agreed method. Processing depends on the payment provider and supplier; we will share an update when we receive one. Keep your payment receipt and any supplier correspondence until the matter is resolved.'] },
      { heading: '4. Changes and partial cancellations', paragraphs: ['A request to change dates, names, traveller numbers or services may be treated as a cancellation and a new booking by a supplier. It can result in a fare difference, amendment fee, new deposit or loss of availability. A partial cancellation may also change the price or per-person cost for the remaining travellers. We will confirm available options and known charges before proceeding.'] },
      { heading: '5. Supplier or operational changes', paragraphs: ['If a travel supplier cancels or changes a service, or an event outside reasonable control disrupts travel, contact us promptly. Available alternatives, credits or refunds depend on the supplier conditions and applicable law. We will pass on the options made available to us and help coordinate the next steps; do not assume a replacement service or refund until it is confirmed in writing.'] },
      { heading: '6. Insurance and urgent assistance', paragraphs: ['We recommend that travellers consider travel insurance suited to their trip, including cover for cancellation, medical needs and travel disruption. Insurance coverage depends on the policy and insurer; contact the insurer directly to understand eligibility, deadlines and documents required for a claim.'] },
    ],
  },
}
const faqs = [
  ['How do I plan a trip?', 'Explore the sample journeys, then message our team with your preferred dates, destination and group size for a personalised quote.'],
  ['Are the itineraries and prices confirmed?', 'The journeys on this site are examples. Prices, dates, inclusions and availability must be confirmed with our team before booking.'],
  ['How does the ₹4,999 advance work?', 'For eligible trips, ₹4,999 per traveller is an advance towards the total package price, not an additional charge. Ask our team about eligibility and the payment schedule for your trip.'],
  ['Can I customise a trip?', 'Tell our team what you have in mind. Customisation depends on the destination, travel dates and availability.'],
  ['What if I need to cancel or reschedule?', 'Terms depend on your trip and its providers. Ask for the applicable cancellation, refund and rescheduling conditions before making a payment.'],
  ['Can I travel solo?', 'Ask our team about the options for solo travellers and any group departures available for your dates.'],
  ['How do I find an existing booking?', 'Open the Find Booking page and enter your booking reference (it looks like JT-4KX9Q2) along with the email you booked with. You will see your trip details, payment status and next steps. If you cannot find your reference, message our team on WhatsApp and we will locate it for you.'],
]
function PageHero({ label, title, intro }: { label: string; title: string; intro: string }) { return <section className="inner-hero editorial-hero"><div className="wrap"><span className="eyebrow">{label}</span><h1>{title}</h1><p>{intro}</p></div></section> }
function ContactCTA({ text = 'Talk to our team' }: { text?: string }) { return <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><MessageCircle size={17}/> {text}</a> }

export function SupportPage() { return <><PageHero label="HERE FOR THE JOURNEY" title="A little help goes a long way." intro="From first questions to the finishing touches, we're here to help you travel with confidence."/><section className="section wrap support-layout"><div><span className="eyebrow">BEFORE YOU GO</span><h2>Good questions.<br/>Clear answers.</h2><p>Find a little clarity for the road ahead. For anything specific, our team is just a message away.</p><ContactCTA text="Chat on WhatsApp"/></div><div className="detail-questions support-faq">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section><section className="inner-cta"><div className="wrap"><span className="eyebrow light">STILL NEED A HAND?</span><h2>Let&apos;s figure it out<br/>together.</h2><p>For booking assistance or a new trip, speak directly with our team.</p><ContactCTA text="WhatsApp +91 8108801090"/></div></section></> }

export function ContactPage({ initialDestination = '', initialTravelWindow = '' }: { initialDestination?: string; initialTravelWindow?: string } = {}) {
  const travelBenefits = [
    { title: 'Tailor-Made Holidays', description: 'Trips designed around your interests and budget.', Icon: Compass },
    { title: 'Expert Guidance', description: 'Personal assistance from experienced travel specialists.', Icon: HeartHandshake },
    { title: 'Hassle-Free Planning', description: 'Flights, stays, sightseeing and visa assistance.', Icon: Sparkles },
    { title: 'Dedicated Support', description: "We're here to support you throughout your journey.", Icon: MessageCircle },
    { title: 'Flexible Payment', description: 'Ask about payment schedules suited to your itinerary and supplier terms.', Icon: CreditCard },
    { title: 'Easy Refund Support', description: 'We make it simple to request eligible refunds and guide you through the applicable terms.', Icon: RotateCcw },
  ]
  const officeAddress = '4086, Rustomjee Eaze Zone Mall, Malad, Sunder Nagar, Malad West, Mumbai, Maharashtra 400064, India.'
  const directionsUrl = 'https://maps.google.com/?q=4086+Rustomjee+Eaze+Zone+Mall+Malad+West+Mumbai+400064'

  return <div className="jt-contact-page">
    <section className="jt-contact-hero" aria-labelledby="contact-heading">
      <div className="wrap jt-contact-hero-grid">
        <div className="jt-contact-hero-copy">
          <span className="eyebrow">YOUR TRAVEL DREAMS. OUR EXPERTISE.</span>
          <h1 id="contact-heading">LET&apos;S MAKE YOUR NEXT HOLIDAY HAPPEN!</h1>
          <p className="jt-contact-intro">Every traveller is different, and so should be every holiday. From family getaways and romantic escapes to international adventures, we create personalised travel experiences tailored to your preferences, budget and travel style.</p>
          <div className="jt-contact-actions">
            <EnquiryButton enquiryContext="planning your next holiday" whatsappNumber="917039673096" className="btn btn-primary jt-contact-plan-button">PLAN MY TRIP <ArrowRight size={17}/></EnquiryButton>
            <a className="jt-contact-whatsapp" href="https://wa.me/917039673096" target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/> Chat on WhatsApp</a>
          </div>
        </div>

      </div>
    </section>

    <section className="jt-contact-benefits" aria-labelledby="contact-benefits-heading">
      <div className="wrap">
        <div className="jt-contact-section-heading">
          <span className="eyebrow">TRAVEL, THOUGHTFULLY ARRANGED</span>
          <h2 id="contact-benefits-heading">WHY TRAVEL WITH JUSTTRAVEL360?</h2>
        </div>
        <div className="jt-contact-benefit-grid">
          {travelBenefits.map(({ title, description, Icon }) => <article className="jt-contact-benefit" key={title}>
            <Icon aria-hidden="true" size={25}/>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>)}
        </div>
      </div>
    </section>

    <section className="jt-travel-enquiry section" aria-labelledby="travel-enquiry-heading">
      <div className="wrap">
        <TravelEnquiryForm initialDestination={initialDestination} initialTravelWindow={initialTravelWindow}/>
      </div>
    </section>

    <section className="jt-contact-connect section" id="lets-connect" aria-labelledby="lets-connect-heading">
      <div className="wrap jt-contact-connect-grid">
        <div className="jt-contact-details">
          <span className="eyebrow">LET&apos;S CONNECT</span>
          <h2 id="lets-connect-heading">Your plans start with a conversation.</h2>
          <p>Have a destination in mind? Or need help finding one? Tell us your travel plans, and we&apos;ll help make them happen.</p>
          <div className="jt-contact-methods">
            <div className="jt-contact-method">
              <span className="jt-contact-method-icon"><Phone aria-hidden="true" size={19}/></span>
              <span><small>CALL / WHATSAPP</small><strong>+91 7039673096</strong></span>
              <div className="jt-contact-method-actions"><a href="tel:+917039673096">Call</a><a className="jt-contact-method-chat" href="https://wa.me/917039673096" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
            </div>
          </div>
        </div>
        <article className="jt-contact-office">
          <div className="jt-contact-office-image jt-contact-office-map"><iframe title="Map showing JustTravel360’s office in Malad West, Mumbai" src="https://maps.google.com/maps?q=4086%20Rustomjee%20Eaze%20Zone%20Mall%20Malad%20West%20Mumbai%20400064&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/></div>
          <div className="jt-contact-office-copy">
            <span className="eyebrow">VISIT OUR OFFICE</span>
            <h3>Say hello in Mumbai.</h3>
            <address>{officeAddress}</address>
            <a className="jt-contact-directions" href={directionsUrl} target="_blank" rel="noopener noreferrer"><MapPin aria-hidden="true" size={17}/> Open in Google Maps <ArrowRight size={16}/></a>
          </div>
        </article>
      </div>
    </section>

    <section className="jt-contact-final" aria-labelledby="contact-final-heading">
      <div className="wrap jt-contact-final-inner">
        <div><span className="eyebrow">LET&apos;S GET YOU GOING</span><h2 id="contact-final-heading">YOUR NEXT ADVENTURE STARTS WITH A CONVERSATION.</h2><p>Not sure where to go? Let&apos;s find the perfect destination together.</p></div>
        <EnquiryButton enquiryContext="planning your next holiday" whatsappNumber="917039673096" className="btn btn-primary jt-contact-plan-button">PLAN MY TRIP <ArrowRight size={17}/></EnquiryButton>
      </div>
    </section>
  </div>
}

export function AboutPage() { return <><PageHero label="OUR STORY" title="We build through travel." intro="Travel is about more than where you go. It's about what you bring back."/><section className="section wrap story-editorial" id="philosophy"><div className="story-editorial-image" role="img" aria-label="Mountain landscape"/><div><span className="eyebrow">OUR PHILOSOPHY</span><h2>Go further.<br/>Feel more.</h2><p>At JustTravel360, we believe a journey is made of more than destinations. It&apos;s the people you meet, the unexpected moments and the stories that stay long after you get home.</p><p>Our approach is simple: thoughtful journeys, meaningful connection and honest information to help travellers explore with confidence.</p><Link href="/trips" className="text-link">Find your journey <ArrowRight size={16}/></Link></div></section><section className="values-section"><div className="wrap"><span className="eyebrow">WHAT GUIDES US</span><h2>Travel with a little more meaning.</h2><div className="values-grid"><div><Compass/><h3>Curiosity first</h3><p>Go beyond the familiar and discover a place in your own way.</p></div><div><HeartHandshake/><h3>People matter</h3><p>Thoughtful support and meaningful connections make the journey.</p></div><div><Sparkles/><h3>Details with purpose</h3><p>Plan with care so there is more room for the moments that matter.</p></div></div></div></section><section className="inner-cta"><div className="wrap"><span className="eyebrow light">THE WORLD IS WAITING</span><h2>Let&apos;s make a story<br/>worth telling.</h2><Link href="/contact" className="btn btn-primary">Plan a trip <ArrowRight size={16}/></Link></div></section></> }

export function StoriesPage() { return <><PageHero label="NOTES FROM THE ROAD" title="Stories worth travelling for." intro="A little inspiration for wherever you're headed next."/><section className="section wrap stories-empty"><div className="stories-image" role="img" aria-label="A scenic mountain journey"/><div><span className="eyebrow">THE NEXT CHAPTER</span><h2>The best stories are still to come.</h2><p>Travel guides and stories will appear here when published. Until then, find inspiration in journeys made for exploring.</p><Link href="/trips" className="btn btn-primary">Explore journeys <ArrowRight size={16}/></Link></div></section></> }

export function PolicyPage({ slug }: { slug?: string }) {
  const policy = policies.find(item => item.slug === slug)
  if (slug && !policy) return null
  return <><PageHero label="THE DETAILS" title={policy?.title ?? 'Information & policies.'} intro={policy?.description ?? 'The important details, all in one place. Ask our team for the terms that apply to your journey.'}/><section className="section wrap policy-layout"><nav aria-label="Policy pages" className="policy-nav"><span className="eyebrow">EXPLORE THE DETAILS</span>{policies.map(item => <Link key={item.slug} href={`/policies/${item.slug}`} aria-current={item.slug === slug ? 'page' : undefined}>{item.title}<ArrowRight size={15}/></Link>)}</nav><div className="policy-content">{policy ? <><span className="eyebrow">IMPORTANT INFORMATION</span><h2>Read before you travel.</h2><p className="policy-summary">{policyDocuments[policy.slug].summary}</p><div className="policy-document">{policyDocuments[policy.slug].sections.map(section => <section className="policy-document-section" key={section.heading}><h3>{section.heading}</h3>{section.paragraphs.map((paragraph, index) => <p key={`${section.heading}-${index}`}>{paragraph}</p>)}{section.points && <ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>}</section>)}</div><aside className="policy-document-note"><strong>Trip-specific terms apply</strong><p>Review the quote, invoice, written booking confirmation and supplier conditions for your journey alongside this general information. Contact us if anything is unclear before you pay.</p></aside><ContactCTA text="Ask our team"/></> : <><span className="eyebrow">TRAVEL WITH CLARITY</span><h2>Know before you go.</h2><p>Our company-specific policies are being prepared. Select a topic for more information, and contact our team to request the applicable terms before you book.</p><div className="policy-cards">{policies.map(item => <Link href={`/policies/${item.slug}`} key={item.slug}><strong>{item.title}</strong><span>{item.description}</span><ArrowRight size={18}/></Link>)}</div></>}</div></section></>
}

export function isPolicySlug(slug: string) { return policies.some(item => item.slug === slug) }
