import type { Metadata } from 'next'
import WorkGrid from '@/components/WorkGrid'
import { projects } from '@/lib/projects'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Architecture and interior design projects',
  description:
    'Houses, home interiors, a restaurant and an office designed by onemorestorey, architects and interior designers in Sonipat working across Delhi, Gurugram and Rohtak.',
  path: '/work',
})

export default function Work() {
  return (
    <div className="wrap page">
      <header className="phead">
        <h1>Work</h1>
        <p>{projects.length} projects: houses, interiors, restaurants and our own office. Most are shown as 3D visualisations, and each project page says which images are renders.</p>
      </header>
      <WorkGrid />
    </div>
  )
}
