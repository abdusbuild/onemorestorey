import Image from 'next/image'
import Link from 'next/link'
import ProjectCard from '@/components/ProjectCard'
import { getProject } from '@/lib/projects'
import { services } from '@/lib/services'

const featured = ['ravi-residence', 'restaurant-and-bar', 'rudra-residence', 'sonipat-residence', 'neelakantha', 'golden-park'].map((s) => getProject(s)!)

export default function Home() {
  return (
    <>
      <div className="hero">
        <Image src="/img/projects/rohtak-residence/01.jpg" alt="Two-storey residence in Rohtak with a deep cantilevered roof, stone cladding and planted balconies" fill priority sizes="100vw" />
        <div className="wrap">
          <div>
            <h1>Houses, interiors and places to gather, from Sonipat.</h1>
            <div className="btns"><Link className="btn fill" href="/work">See the work</Link><Link className="btn" href="/contact">Start a project</Link></div>
          </div>
          <div>
            <p>onemorestorey is an architecture and interior design studio working across Haryana and Delhi NCR. We design whole buildings and the rooms inside them, and we draw every one of them before it is built.</p>
            <p className="cap">Rohtak Residence</p>
          </div>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="head"><h2>Selected work</h2><Link className="more" href="/work">All projects &rarr;</Link></div>
          <div className="grid works">{featured.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
        </div>
      </section>

      <section className="band">
        <div className="wrap grid">
          <div className="intro">
            <h2>One studio, shell to interior</h2>
            <p>The facade, the plan and the joinery are drawn by the same hands, and every project is visualised before construction.</p>
            <Link className="btn" href="/about">About the studio</Link>
          </div>
          <ul>{services.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
        </div>
      </section>

      <section className="cta">
        <div className="wrap">
          <h2>Planning a house, a floor or an interior?</h2>
          <p>Tell us about the plot and the timeline. We reply within two working days.</p>
          <Link className="btn acc" href="/contact">Start a project</Link>
        </div>
      </section>
    </>
  )
}
