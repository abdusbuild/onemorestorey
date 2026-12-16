import Image from 'next/image'
import Link from 'next/link'
import WorkGrid from '@/components/WorkGrid'
import EnquiryForm from '@/components/EnquiryForm'
import { projects, types } from '@/lib/projects'
import { site } from '@/lib/site'

const services = [
  ['Architecture', 'New houses, extensions and added floors, from plot study to working drawings.'],
  ['Interiors', 'Complete interiors for homes: planning, joinery, lighting, materials and furniture.'],
  ['Hospitality', 'Restaurants, bars and cafes, designed around how guests move and how staff work.'],
  ['Visualisation', 'Photoreal 3D views of every project before construction starts, so decisions are made early.'],
]

export default function Home() {
  const cities = new Set(projects.map((p) => p.city.split(',')[0]).filter(Boolean))
  const facts = [[projects.length, 'projects shown'], [cities.size, 'cities'], [types.length, 'disciplines']] as const
  return (
    <>
      <div className="hero">
        <Image src="/img/rohtak.jpg" alt="Two-storey residence in Rohtak with a deep cantilevered roof, stone cladding and planted balconies" fill priority sizes="100vw" />
        <div className="wrap">
          <div>
            <h1>Houses, interiors and places to gather, from Sonipat.</h1>
            <div className="btns"><Link className="btn fill" href="#work">See the work</Link><Link className="btn" href="#contact">Start a project</Link></div>
          </div>
          <div>
            <p>onemorestorey is an architecture and interior design studio working across Haryana and Delhi NCR. We design whole buildings and the rooms inside them, and we draw every one of them before it is built.</p>
            <p className="cap">Rohtak Residence</p>
          </div>
        </div>
      </div>

      <section id="work"><div className="wrap"><WorkGrid /></div></section>

      <section className="band" id="practice">
        <div className="wrap grid">
          <div className="intro">
            <h2>What we do</h2>
            <p>One studio for the shell and the interior, so the facade, the plan and the joinery are drawn by the same hands. Every project is modelled and visualised before construction, so clients see the building they are paying for.</p>
          </div>
          <ul>{services.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
        </div>
      </section>

      <section className="studio" id="studio">
        <div className="wrap grid">
          <figure>
            <Image src="/img/golden-park.jpg" alt="Completed four-storey corner building in Golden Park, Delhi" width={1086} height={1448} sizes="(max-width: 860px) 100vw, 600px" />
            <figcaption>Golden Park, Delhi. Completed.</figcaption>
          </figure>
          <div className="txt">
            <h2>The studio</h2>
            <p>onemorestorey is based in Sonipat, Haryana. The name is the brief we hear most often: a family that needs one more storey, one more room, one more reason to stay. We take on private homes, residential interiors and hospitality fit-outs, and we stay with a project from the first sketch to the site.</p>
            {/* TODO: founder name, year founded, team size, one line on site supervision */}
            <div className="facts">{facts.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
          </div>
        </div>
      </section>

      <section className="contact" id="contact">
        <div className="wrap grid">
          <div className="l">
            <h2>Start a project</h2>
            <p>Tell us what you are building, where, and roughly when. We reply within two working days.</p>
            <dl>
              <dt>Studio</dt><dd>{site.city}</dd>
              <dt>Email</dt><dd>{site.email}</dd>
              <dt>Phone and WhatsApp</dt><dd>{site.phone}</dd>
              <dt>Instagram</dt><dd>{site.instagram}</dd>
            </dl>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  )
}
