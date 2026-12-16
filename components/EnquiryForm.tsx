'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { sendEnquiry, type EnquiryState } from '@/app/actions'

const initial: EnquiryState = { ok: false, message: '' }

export default function EnquiryForm() {
  const [state, action, pending] = useActionState(sendEnquiry, initial)
  const v = state.values ?? {}
  if (state.ok) return <p className="sent big" role="status">{state.message}</p>
  return (
    <form action={action} className="enq" key={state.message}>
      <div className="row2">
        <label>Name<input name="name" autoComplete="name" required defaultValue={v.name} /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" required defaultValue={v.phone} /></label>
      </div>
      <div className="row2">
        <label>Project type
          <select name="type" defaultValue={v.type ?? 'New house'}>
            <option>New house</option><option>Adding a floor</option><option>Interiors</option>
            <option>Restaurant or hospitality</option><option>Something else</option>
          </select>
        </label>
        <label>City<input name="city" placeholder="Sonipat, Panipat, Delhi..." defaultValue={v.city} /></label>
      </div>
      <label>About the project<textarea name="msg" placeholder="Plot size, number of floors, budget range, timeline" defaultValue={v.msg} /></label>
      <label className="hp" aria-hidden>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      <label className="consent">
        <input type="checkbox" name="consent" value="yes" required />
        <span>I agree that onemorestorey may use these details to reply to my enquiry, as set out in the <Link href="/privacy">privacy policy</Link>. I can withdraw this at any time.</span>
      </label>
      <div><button className="btn acc" type="submit" disabled={pending}>{pending ? 'Sending...' : 'Send enquiry'}</button></div>
      {state.message && <p className="sent" role="status">{state.message}</p>}
    </form>
  )
}
