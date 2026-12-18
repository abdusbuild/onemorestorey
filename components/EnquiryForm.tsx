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
const phoneChars = only(/[^0-9+\-\s()]/g)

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
        <label>Phone<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={16} placeholder="98765 43210" defaultValue={v.phone} onInput={phoneChars} /></label>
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
