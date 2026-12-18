import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { services } from '@/lib/services'
import { site } from '@/lib/site'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'About the studio: architects in Sonipat',
  description:
    'Architecture and interior design studio in Sonipat, run by Bhumik Walia. Houses, extra floors and interiors for clients in Delhi, Gurugram, Rohtak and Sonipat.',
  previewDescription: 'An architecture and interiors studio in Sonipat, run by Bhumik Walia, working across Delhi NCR.',
  path: '/about',
})

const values = [
  ['We tell you what is real.', 'Every render on this site is labelled as a render, so you never mistake a visualisation for a photograph. When we show you a design, we also tell you what the lighting and the camera angle are flattering.'],
  ['We start with the house you already have.', 'We are named after adding a floor to a family house. Before we draw anything new, we look at what is already there: the structure, the stairs, the water tank on the roof, and how the family actually uses the rooms.'],
  ['We design for the site, not for the photo.', 'Every plot faces its own street, its own neighbours and its own sun. We ask which way the big windows face before we talk about finishes, and we would rather draw a plain shade than a garden nobody will water.'],
  ['You talk to the people drawing your house.', 'One number, +91 83689 64364, for calls and WhatsApp. Whoever picks up is working on your project, not running a sales desk.'],
] as const

export default function About() {
  return (
    <>
      <div className="wrap page abt">
        <header className="ahead">
          <p className="k">About</p>
          <h1>An architecture and interiors studio working across Delhi NCR, run by {site.founder}.</h1>
        </header>
        <div className="grid apics">
          <figure className="a1">
            <Image src="/img/projects/studio-office/03.jpg" alt="The onemorestorey office: a curved plaster wall with an arched glass opening beside a curved sofa" width={1800} height={1800} preload fetchPriority="high" sizes="(max-width: 860px) 100vw, 58vw" />
          </figure>
          <figure className="a2">
            <Image src="/img/projects/studio-office/01.jpg" alt="Reception seating by a long window with horizontal blinds" width={1320} height={1320} sizes="(max-width: 860px) 100vw, 34vw" />
            <figcaption>Our office in Sonipat. Both images are 3D renders.</figcaption>
          </figure>
        </div>
        <div className="grid atext">
          <p className="lead">The name comes from the job people ask us for most: one more floor on top of a family house.</p>
          <div>
            <p>We also design commercial and institutional buildings, do interiors, make 3D visualisations, and give planning advice before a design starts. Our clients are in Delhi, Gurugram, Rohtak and Sonipat, and the studio itself is in Sonipat.</p>
            <p>Most of the images on this site are 3D visualisations, and each project page tells you which ones are renders.</p>
            {/* TODO: Bhumik's photo, a few lines in his own words, the year the studio started */}
          </div>
        </div>
      </div>

      <section className="wwd">
        <div className="wrap grid">
          <div className="wwd-l">
            <h2>What we do</h2>
            <p>The same people design the building and the inside of it, so nothing gets lost between the architect and the interior designer.</p>
            <figure>
              <Image src="/img/projects/ravi-residence/02.jpg" alt="Ravi Residence: a full-height timber jali between the entrance and the living room" width={1800} height={1350} sizes="(max-width: 860px) 100vw, 40vw" />
              <figcaption>Ravi Residence, interiors. 3D render.</figcaption>
            </figure>
          </div>
          <ul className="wwd-r">
            {services.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="values">
        <div className="wrap grid">
          <h2>How we work</h2>
          <ul>
            {values.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ul>
          <p className="vend">If you have a plot or a house in mind, <Link href="/contact">get in touch</Link>.</p>
        </div>
      </section>
    </>
  )
}
