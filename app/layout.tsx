import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import { site } from '@/lib/site'
import './globals.css'

// Tells search engines where the studio is and which cities it works in.
const business = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: site.name,
  url: site.url,
  email: site.email,
  telephone: site.phone.replace(/\s/g, ''),
  image: `${site.url}/img/projects/studio-office/02.jpg`,
  founder: { '@type': 'Person', name: site.founderName, jobTitle: 'Architect' },
  address: { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'Sonipat', postalCode: '131001', addressRegion: 'Haryana', addressCountry: 'IN' },
  areaServed: ['Delhi', 'Gurugram', 'Rohtak', 'Sonipat'].map((name) => ({ '@type': 'City', name })),
}

const archivo = Archivo({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap' })

// viewport-fit=cover lets the page run edge to edge on notched iPhones; globals.css pads
// text and the WhatsApp button back inside the safe area with env(safe-area-inset-*).
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
}

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'onemorestorey | Architecture and interiors, Delhi NCR', template: '%s | onemorestorey' },
  description:
    'onemorestorey is an architecture and interiors studio based in Sonipat and working across Delhi NCR, with clients in Delhi, Gurugram, Rohtak and Sonipat. Homes, extra floors, commercial and institutional buildings, interiors and 3D visualisation.',
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: 'onemorestorey', images: ['/img/projects/rohtak-residence/01.jpg'], locale: 'en_IN' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-IN" className={archivo.className}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, '\\u003c') }} />
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  )
}
