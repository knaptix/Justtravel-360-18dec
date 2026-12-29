import { Landmark } from 'lucide-react'

const logos = [
  ['Visa', '/payment-visa.svg'],
  ['Mastercard', '/payment-mastercard.svg'],
  ['RuPay', '/payment-rupay.svg'],
  ['UPI', '/payment-upi.svg'],
  ['Google Pay', '/payment-google-pay.svg'],
  ['PhonePe', '/payment-phonepe.svg'],
  ['Paytm', '/payment-paytm.svg'],
  ['Razorpay', '/payment-razorpay.svg'],
]

export function PaymentMarks() {
  return <div className="payment-strip"><div><strong>PAYMENT OPTIONS</strong><p>Online payments are launching soon. Reserve any priced journey now with a ₹2,999 booking amount and pay the balance later.</p></div><div className="payment-marks" aria-label="Payment options">{logos.map(([name, src]) => <span className="payment-logo" key={name}><img src={src} alt={name} loading="lazy"/></span>)}<span className="payment-logo payment-netbanking"><Landmark size={18} aria-hidden="true"/>Net Banking</span></div></div>
}
