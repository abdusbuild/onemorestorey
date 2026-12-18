import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import { site } from '@/lib/site'
import { abs, ids, ldJson, seo } from '@/lib/seo'
import './globals.css'

// The studio (ProfessionalService is a LocalBusiness, so this one node is also the Organization)
// and the website. Pages point at these by @id instead of repeating them.
// No ratings or reviews here: only add them if they come from real, visible customer reviews.
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': ids.org,
      name: site.name,
      description: 'Architecture and interior design studio in Sonipat, Haryana, working across Delhi NCR.',
      url: site.url,
      logo: { '@type': 'ImageObject', url: abs(seo.logo), width: 512, height: 512 },
      image: abs('/img/projects/studio-office/02.jpg'),
      email: site.email,
      telephone: site.phone.replace(/\s/g, ''),
      address: {
        '@type': 'PostalAddress',
        streetAddress: site.address,
        addressLocality: 'Sonipat',
        postalCode: '131001',
        addressRegion: 'Haryana',
        addressCountry: 'IN',
      },
      geo: { '@type': 'GeoCoordinates', ...seo.geo },
      hasMap: site.mapUrl,
      areaServed: [
        ...seo.areaServed.map((name) => ({ '@type': 'City', name })),
        { '@type': 'AdministrativeArea', name: 'Delhi NCR' },
      ],
      founder: { '@type': 'Person', name: site.founderName, jobTitle: 'Architect' },
      knowsAbout: ['Architecture', 'Interior design', 'Residential architecture', '3D visualisation'],
      sameAs: seo.sameAs,
    },
    {
      '@type': 'WebSite',
      '@id': ids.website,
      url: site.url,
      name: site.name,
      inLanguage: 'en-IN',
      publisher: { '@id': ids.org },
    },
  ],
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

const description =
  'onemorestorey is an architecture and interior design studio in Sonipat. Architects for new houses, extra floors and interiors across Delhi NCR: Sonipat, Delhi, Gurugram and Rohtak.'

// Defaults for every page. Each page sets its own title, description, canonical, Open Graph and
// Twitter card through pageMeta() in lib/seo.ts. No canonical here, so the 404 page has none.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Architect in Sonipat and Delhi NCR | onemorestorey', template: '%s | onemorestorey' },
  description,
  applicationName: site.name,
  appleWebApp: { title: site.name, statusBarStyle: 'default' },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_IN',
    images: [{ url: seo.defaultImage, width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: 'summary_large_image', images: [seo.defaultImage] },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-IN" className={archivo.className}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(graph)} />
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  )
}
