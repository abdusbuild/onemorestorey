import type { Metadata } from 'next'
import WorkGrid from '@/components/WorkGrid'
import { projects } from '@/lib/projects'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Homes, interiors and commercial projects by onemorestorey, an architecture and interiors studio working across Delhi NCR.',
}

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
