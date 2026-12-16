import type { Metadata } from 'next'
import WorkGrid from '@/components/WorkGrid'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Houses, interiors and hospitality projects by onemorestorey, an architecture studio in Sonipat, Haryana.',
}

export default function Work() {
  return (
    <div className="wrap page">
      <header className="phead">
        <h1>Work</h1>
        <p>Houses, interiors, hospitality and workplaces across Haryana and Delhi. Projects marked &ldquo;In design&rdquo; are shown with 3D visualisations.</p>
      </header>
      <WorkGrid />
    </div>
  )
}
