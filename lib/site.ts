// Studio details used across the site, the privacy policy and the terms.
// Every value in [brackets] is a placeholder: replace it before going live.
export const site = {
  name: 'onemorestorey',
  legalName: '[registered business name and type, e.g. sole proprietorship or LLP]',
  address: 'SCO No. 70, First Floor, Rishika Galleria',
  city: 'Sonipat 131001, Haryana',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rishika+Galleria+Sonipat+Haryana',
  email: 'business@onemorestorey.com',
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
