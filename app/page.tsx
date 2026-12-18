import Image from 'next/image'
import Link from 'next/link'
import ProjectCard from '@/components/ProjectCard'
import ProjectIndex from '@/components/ProjectIndex'
import HScroll from '@/components/HScroll'
import ArticleCard from '@/components/journal/ArticleCard'
import { getProject, projects } from '@/lib/projects'
import { getArticles } from '@/lib/journal'
import { services } from '@/lib/services'
import { site } from '@/lib/site'

const featured = ['ravi-residence', 'restaurant-and-bar', 'neelakantha', 'sonipat-residence']
  .map((s) => getProject(s))
  .filter((p) => p !== undefined)

export default function Home() {
  const articles = getArticles()
  return (
    <>
      <div className="hero">
        <Image src="/img/projects/rohtak-residence/01.jpg" alt="Two-storey residence in Rohtak with a deep cantilevered roof, stone cladding and planted balconies" fill priority sizes="100vw" />
        <div className="wrap">
          <div>
            <h1>Architecture and interiors across Delhi NCR.</h1>
          </div>
          <div>
            <p>We design new houses, add floors to old ones, and do the interiors, for clients in Delhi, Gurugram, Rohtak and Sonipat. The studio is in Sonipat.</p>
            <p className="cap">Rohtak Residence, 3D render</p>
          </div>
        </div>
      </div>

      <section id="work">
        <div className="wrap">
          <div className="head"><h2>Selected work</h2><Link className="more" href="/work">View all projects</Link></div>
          <div className="grid works">{featured.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
        </div>
      </section>

      <section className="band">
        <div className="wrap grid">
          <div className="intro">
            <h2>One studio, from the plot to the furniture</h2>
            <p>The same people draw the facade, the plan and the joinery, and you see every project in 3D before anything is built.</p>
            <Link className="btn" href="/about">About the studio</Link>
          </div>
          <ul>{services.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
        </div>
      </section>

      <section id="projects" className="home-index">
        <div className="wrap">
          <div className="head">
            <h2>Index <sup className="count">{projects.length}</sup></h2>
            <p className="k key"><b>3D</b> visualisation of the design <span aria-hidden="true">·</span> <b>Photo</b> built and photographed</p>
          </div>
          <ProjectIndex />
        </div>
      </section>

      {articles.length > 0 && (
        <section className="home-journal">
          <div className="wrap">
            <div className="head"><h2>From the journal</h2><Link className="more" href="/journal">View all articles</Link></div>
            <HScroll label="Journal articles">{articles.map((a) => <ArticleCard key={a.slug} a={a} />)}</HScroll>
          </div>
        </section>
      )}

      <section className="cta">
        <div className="wrap grid">
          <div className="cta-l">
            <h2>Start a project</h2>
            <p>A new house, a floor added to an existing one, or an interior. Send us the location, the plot size and when you would like to begin.</p>
            <Link className="btn acc" href="/contact">Send an enquiry</Link>
          </div>
          <dl className="cta-r">
            <div><dt>Call</dt><dd><a href={site.phoneHref}>{site.phone}</a></dd></div>
            <div><dt>WhatsApp</dt><dd><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">{site.phone}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            <div><dt>Studio</dt><dd><a href={site.mapUrl} target="_blank" rel="noopener noreferrer">{site.address}, {site.city}</a></dd></div>
          </dl>
        </div>
      </section>
    </>
  )
}
