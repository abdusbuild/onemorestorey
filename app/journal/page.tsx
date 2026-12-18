import type { Metadata } from 'next'
import JournalIndex from '@/components/journal/JournalIndex'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Journal: notes on houses and interiors in Delhi NCR',
  description:
    'Notes from onemorestorey, an architecture studio in Sonipat: designing houses for the Delhi NCR summer, adding a floor to your house, how a design gets made, and our own office.',
  path: '/journal',
})

export default function Journal() {
  return <JournalIndex />
}
