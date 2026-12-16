// Studio details used across the site, the privacy policy and the terms.
// Every value in [brackets] is a placeholder: replace it before going live.
export const site = {
  name: 'onemorestorey',
  legalName: '[registered business name and type, e.g. sole proprietorship or LLP]',
  address: '[full studio address]',
  city: 'Sonipat, Haryana',
  email: '[studio email]',
  phone: '[phone / WhatsApp number]',
  instagram: '[Instagram handle]',
  privacyContact: '[name of the person responsible for privacy]',
  serviceProviders: '[hosting company, email provider, file storage, e.g. Vercel, Resend, Google Workspace]',
  enquiryRetention: '12 months',
  courts: 'Sonipat, Haryana',
  policyUpdated: '[date of publishing]',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://onemorestorey.com',
}

export const isPlaceholder = (v: string) => v.startsWith('[')
