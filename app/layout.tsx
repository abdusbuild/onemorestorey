import type { Metadata } from 'next'
import { Archivo } from 'next/font/google'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { site } from '@/lib/site'
import './globals.css'

const archivo = Archivo({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'onemorestorey | Architecture and interiors, Sonipat', template: '%s | onemorestorey' },
  description:
    'onemorestorey is an architecture and interior design studio in Sonipat, Haryana, designing houses, interiors and hospitality spaces across Haryana and Delhi NCR.',
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: 'onemorestorey', images: ['/img/projects/rohtak-residence/01.jpg'], locale: 'en_IN' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-IN" className={archivo.className}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
