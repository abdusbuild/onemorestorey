import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { projects, types } from '@/lib/projects'
import { services } from '@/lib/services'

export const metadata: Metadata = {
  title: 'About',
  description: 'onemorestorey is an architecture and interior design studio in Sonipat, Haryana.',
}

const approach = [
  ['Brief and site', 'We visit the plot, measure what is there and write down what the family or business actually needs.'],
  ['Design', 'Plans, sections and elevations, worked through with you until the layout is right.'],
  ['Visualise', 'Photoreal 3D views of the exterior and interiors, so every material and colour is agreed before money is spent.'],
  ['Drawings and site', 'Working drawings for the contractor, and regular site visits until handover.'],
]

export default function About() {
  const cities = new Set(projects.map((p) => p.city.split(',')[0]).filter(Boolean))
  const facts = [[projects.length, 'projects shown'], [cities.size, 'cities'], [types.length, 'disciplines']] as const
  return (
    <>
      <div className="wrap page">
        <div className="grid about">
          <div className="txt">
            <h1>About the studio</h1>
            <p className="lead">onemorestorey is an architecture and interior design studio based in Sonipat, Haryana.</p>
            <p>The name is the brief we hear most often: a family that needs one more storey, one more room, one more reason to stay. We take on private homes, residential interiors and hospitality fit-outs, and we stay with a project from the first sketch to the site.</p>
            {/* TODO: founder name, year founded, team size, one line on site supervision */}
            <div className="facts">{facts.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
          </div>
          <figure>
            <Image src="/img/projects/golden-park/01.jpg" alt="Completed four-storey corner building in Golden Park, Delhi" width={1086} height={1448} priority sizes="(max-width: 860px) 100vw, 600px" />
            <figcaption>Golden Park, Delhi. Completed.</figcaption>
          </figure>
        </div>
      </div>

      <section className="band">
        <div className="wrap grid">
          <div className="intro">
            <h2>What we do</h2>
            <p>One studio for the shell and the interior, so the facade, the plan and the joinery are drawn by the same hands.</p>
          </div>
          <ul>{services.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>How a project runs</h2>
          <ol className="steps">{approach.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
          <div className="btns"><Link className="btn acc" href="/contact">Start a project</Link><Link className="btn" href="/work">See the work</Link></div>
        </div>
      </section>
    </>
  )
}
