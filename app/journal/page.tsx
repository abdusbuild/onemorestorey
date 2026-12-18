import type { Metadata } from 'next'
import JournalIndex from '@/components/journal/JournalIndex'

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Notes from onemorestorey, an architecture studio working across Delhi NCR: designing for the summer heat, adding a floor, how a design gets made, and our own office.',
  alternates: { canonical: '/journal' },
  openGraph: { title: 'The Journal | onemorestorey', url: '/journal', images: ['/img/projects/rohtak-residence/01.jpg'] },
}

export default function Journal() {
  return <JournalIndex />
}
