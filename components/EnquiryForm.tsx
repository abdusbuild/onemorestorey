'use client'
import Link from 'next/link'
import { useActionState, useEffect } from 'react'
import { sendEnquiry, type EnquiryState } from '@/app/actions'

const initial: EnquiryState = { ok: false, message: '' }

// Drop characters a field should not hold, as they are typed or pasted.
const only = (bad: RegExp) => (e: React.FormEvent<HTMLInputElement>) => {
  const el = e.currentTarget
  const clean = el.value.replace(bad, '')
  if (clean !== el.value) el.value = clean
}
const noDigits = only(/[0-9\u0966-\u096F]/g) // includes Devanagari digits
// Phone: the +91 is shown beside the field, so the field keeps just the 10-digit number.
// A +91, 91 or 0 typed or pasted in front is dropped, and nothing past 10 digits is kept.
const phoneDigits = (e: React.FormEvent<HTMLInputElement>) => {
  const el = e.currentTarget
  let v = el.value.replace(/[^\d+]/g, '')
  if (v.startsWith('+')) {
    if ('+91'.startsWith(v)) return // still typing the +91
    v = v.startsWith('+91') ? v.slice(3) : v.slice(1)
  }
  v = v.replace(/\D/g, '')
  if (v.length >= 12 && v.startsWith('91')) v = v.slice(2)
  else if (v.length >= 11 && v.startsWith('0')) v = v.slice(1)
  v = v.slice(0, 10)
  if (v !== el.value) el.value = v
}

export default function EnquiryForm() {
  const [state, action, pending] = useActionState(sendEnquiry, initial)
  const v = state.values ?? {}
  // Hand the filled-in enquiry over to WhatsApp (the app on phones, WhatsApp Web on computers).
  useEffect(() => { if (state.wa) window.location.href = state.wa }, [state.wa])
  if (state.ok) return (
    <div className="sent big" role="status">
      <p>{state.message}</p>
      {state.wa && <a className="btn acc" href={state.wa}>Open WhatsApp</a>}
    </div>
  )
  return (
    <form action={action} className="enq" key={state.message}>
      <div className="row2">
        <label>Name<input name="name" autoComplete="name" required maxLength={80} defaultValue={v.name} onInput={noDigits} /></label>
        <label>Phone
          <span className="tel"><span aria-hidden>+91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" title="10-digit mobile number" placeholder="98765 43210" defaultValue={v.phone} onInput={phoneDigits} /></span>
        </label>
      </div>
      <div className="row2">
        <label><span>Email <span className="opt">(optional)</span></span><input name="email" type="email" inputMode="email" autoComplete="email" maxLength={120} defaultValue={v.email} /></label>
        <label>City<input name="city" placeholder="Delhi, Gurugram, Rohtak..." defaultValue={v.city} /></label>
      </div>
      <label>Project type
        <select name="type" defaultValue={v.type ?? 'New house'}>
          <option>New house</option><option>Adding a floor</option><option>Interiors</option>
          <option>Restaurant or hospitality</option><option>Something else</option>
        </select>
      </label>
      <label>About the project<textarea name="msg" placeholder="Plot size, number of floors, budget range, timeline" defaultValue={v.msg} /></label>
      <label className="hp" aria-hidden>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      <label className="consent">
        <input type="checkbox" name="consent" value="yes" required />
        <span>I agree that onemorestorey may use these details to reply to my enquiry, as set out in the <Link href="/privacy">privacy policy</Link>. I can withdraw this at any time.</span>
      </label>
      <div><button className="btn acc" type="submit" disabled={pending}>{pending ? 'Sending...' : 'Send enquiry'}</button></div>
      {state.message && <p className="sent" role="alert">{state.message}</p>}
    </form>
  )
}
