'use server'
import { site } from '@/lib/site'

export type EnquiryState = {
  ok: boolean
  message: string
  values?: Record<string, string>
}

const TYPES = ['New house', 'Adding a floor', 'Interiors', 'Restaurant or hospitality', 'Something else']

export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: string) => String(form.get(k) ?? '').trim()
  const values = { name: get('name'), phone: get('phone'), type: get('type'), city: get('city'), msg: get('msg') }

  // Honeypot: real people never see or fill this field.
  if (get('company')) return { ok: true, message: 'Thank you. We will be in touch within two working days.' }

  const digits = values.phone.replace(/[^\d]/g, '')
  if (values.name.length < 2 || values.name.length > 80) return { ok: false, message: 'Please add your name.', values }
  if (digits.length < 10 || digits.length > 15) return { ok: false, message: 'Please add a phone number we can call, with at least 10 digits.', values }
  if (!TYPES.includes(values.type)) values.type = 'Something else'
  if (values.city.length > 80 || values.msg.length > 3000) return { ok: false, message: 'That message is too long. Please shorten it.', values }
  if (form.get('consent') !== 'yes') return { ok: false, message: 'Please tick the consent box so we can reply to you.', values }

  const key = process.env.RESEND_API_KEY
  const to = process.env.ENQUIRY_TO || site.email
  const from = process.env.ENQUIRY_FROM
  if (!key || !to || !from) {
    console.error('Enquiry form is not configured: set RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM.')
    return { ok: false, message: 'Sorry, the form is not working right now. Please call or email the studio instead.', values }
  }

  const text = [
    `Name: ${values.name}`,
    `Phone: ${values.phone}`,
    `Project type: ${values.type}`,
    `City: ${values.city || '-'}`,
    '',
    values.msg || '(no details given)',
    '',
    `Consent to be contacted given on the website at ${new Date().toISOString()}.`,
  ].join('\n')

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: to.split(',').map((s) => s.trim()), subject: `New enquiry: ${values.type}, ${values.name}`, text }),
    })
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
  } catch (err) {
    console.error(err)
    return { ok: false, message: 'Sorry, your enquiry could not be sent. Please try again, or call or email the studio.', values }
  }
  return { ok: true, message: 'Thank you. We will be in touch within two working days.' }
}
