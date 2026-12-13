import { ArrowRight } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry-button'

export function ThailandOffer() {
  return <section className="thailand-offer-section wrap" aria-labelledby="thailand-offer-title">
    <div className="thailand-offer">
      <div className="thailand-offer-copy">
        <span className="thailand-offer-label">A LITTLE THAILAND IN YOUR FUTURE</span>
        <h2 id="thailand-offer-title">Thailand is calling.<br/><em>Make it yours.</em></h2>
        <p>Island days, unforgettable flavours and a journey shaped around you. Tell us what you have in mind and let&apos;s create your Thailand escape.</p>
        <EnquiryButton destination="Thailand">Get my Thailand quote <ArrowRight size={17}/></EnquiryButton>
        <small>Personalised packages · Prices and availability on enquiry</small>
      </div>
      <div className="thailand-offer-image" role="img" aria-label="A longtail boat by the islands of Thailand"/>
    </div>
  </section>
}
