import type { Metadata } from 'next'
import JournalIndex from '@/components/journal/JournalIndex'

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Notes from onemorestorey, an architecture studio in Sonipat: designing for the Haryana climate, how our projects take shape, and life in the studio.',
  alternates: { canonical: '/journal' },
  openGraph: { title: 'The Journal | onemorestorey', url: '/journal', images: ['/img/projects/rohtak-residence/01.jpg'] },
}

export default function Journal() {
  return <JournalIndex />
}
