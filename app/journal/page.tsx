import type { Metadata } from 'next'
import JournalIndex from '@/components/journal/JournalIndex'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Journal: notes on houses and interiors in Delhi NCR',
  description:
    'Notes from onemorestorey, architects in Sonipat: designing for the Delhi NCR summer, adding a floor to your house, and how a design gets made.',
  path: '/journal',
})

export default function Journal() {
  return <JournalIndex />
}
