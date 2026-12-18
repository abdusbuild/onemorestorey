'use server'
import { site } from '@/lib/site'

export type EnquiryState = {
  ok: boolean
  message: string
  values?: Record<string, string>
  /** wa.me link with the enquiry already typed in, opened once the form is accepted. */
  wa?: string
}

const TYPES = ['New house', 'Adding a floor', 'Interiors', 'Restaurant or hospitality', 'Something else']

export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: string) => String(form.get(k) ?? '').trim()
  const values = { name: get('name'), phone: get('phone'), email: get('email'), type: get('type'), city: get('city'), msg: get('msg') }

  // Honeypot: real people never see or fill this field.
  if (get('company')) return { ok: true, message: 'Thank you. We will be in touch within two working days.' }

  // Indian mobile only: 10 digits starting 6-9, with an optional +91 / 91 / 0 in front.
  const digits = values.phone.replace(/[^\d]/g, '')
  const mobile = digits.length === 12 && digits.startsWith('91') ? digits.slice(2)
    : digits.length === 11 && digits.startsWith('0') ? digits.slice(1)
    : digits
  if (values.name.length < 2 || values.name.length > 80) return { ok: false, message: 'Please add your name.', values }
  if (/[0-9\u0966-\u096F]/.test(values.name)) return { ok: false, message: 'Your name should not contain numbers.', values }
  if (/[^0-9+\-\s()]/.test(values.phone)) return { ok: false, message: 'The phone number can only have digits, spaces, brackets, + and -.', values }
  if (!/^[6-9]\d{9}$/.test(mobile)) return { ok: false, message: 'Please add a 10-digit mobile number, for example 98765 43210.', values }
  values.phone = mobile // if a later field fails, the form gets back just the 10 digits
  const phone = `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`
  if (values.email && (values.email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))) return { ok: false, message: 'That email address does not look right. You can also leave it empty.', values }
  if (!TYPES.includes(values.type)) values.type = 'Something else'
  if (values.city.length > 80 || values.msg.length > 3000) return { ok: false, message: 'That message is too long. Please shorten it.', values }
  if (form.get('consent') !== 'yes') return { ok: false, message: 'Please tick the consent box so we can reply to you.', values }

  // The enquiry goes to the studio's WhatsApp, typed in and ready to send.
  const waText = [
    `Hi ${site.name}, I would like to talk about a project.`,
    '',
    `Name: ${values.name}`,
    `Phone: ${phone}`,
    ...(values.email ? [`Email: ${values.email}`] : []),
    `Project type: ${values.type}`,
    `City: ${values.city || '-'}`,
    '',
    values.msg || '',
  ].join('\n').trim()
  const wa = `${site.whatsapp}?text=${encodeURIComponent(waText)}`

  // A copy by email as well, when the email service is set up. Not having it never blocks the enquiry.
  const key = process.env.RESEND_API_KEY
  const to = process.env.ENQUIRY_TO || site.email
  const from = process.env.ENQUIRY_FROM
  if (key && to && from) {
    const text = [
      `Name: ${values.name}`,
      `Phone: ${phone}`,
      `Email: ${values.email || '-'}`,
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
        body: JSON.stringify({ from, to: to.split(',').map((s) => s.trim()), ...(values.email ? { reply_to: values.email } : {}), subject: `New enquiry: ${values.type}, ${values.name}`, text }),
      })
      if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
    } catch (err) {
      console.error(err)
    }
  }

  return { ok: true, message: 'Opening WhatsApp with your enquiry filled in. Press send there and we will reply within two working days.', wa }
}
