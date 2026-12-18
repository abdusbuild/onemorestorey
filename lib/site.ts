// Studio details used across the site, the privacy policy and the terms.
// Every value in [brackets] is a placeholder: replace it before going live.
export const site = {
  name: 'onemorestorey',
  // "Ar." assumes he is registered with the Council of Architecture. Under the Architects Act, 1972
  // only registered architects may use the title, so drop it if that is not the case.
  founder: 'Ar. Bhumik Walia',
  founderName: 'Bhumik Walia',
  legalName: '[registered business name and type, e.g. sole proprietorship or LLP]',
  address: 'SCO No. 70, First Floor, Rishika Galleria',
  city: 'Sonipat 131001, Haryana',
  // The Google Maps place for the studio (Rishika Galleria), by its place id.
  mapUrl: 'https://maps.google.com/?cid=13658045712735650926',
  email: 'business@onemorestorey.com',
  phone: '+91 83689 64364',
  phoneHref: 'tel:+918368964364',
  whatsapp: 'https://wa.me/918368964364',
  instagram: '@onemorestorey_',
  privacyContact: '[name of the person responsible for privacy]',
  serviceProviders: '[hosting company, email provider, file storage, e.g. Vercel, Resend, Google Workspace]',
  enquiryRetention: '12 months',
  courts: 'Sonipat, Haryana',
  policyUpdated: '[date of publishing]',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://onemorestorey.com',
}

export const isPlaceholder = (v: string) => v.startsWith('[')
