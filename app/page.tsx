import type { Metadata } from 'next'
import Link from 'next/link'
import ProjectReel from '@/components/ProjectReel'
import HScroll from '@/components/HScroll'
import ArticleCard from '@/components/journal/ArticleCard'
import { getArticles } from '@/lib/journal'
import { getProject } from '@/lib/projects'
import HomeHero from '@/components/home/HomeHero'
import ProjectZoom from '@/components/home/ProjectZoom'
import ServiceIndex from '@/components/home/ServiceIndex'
import { site } from '@/lib/site'
import { pageMeta } from '@/lib/seo'

// No title: the home page uses the root layout's default title.
export const metadata: Metadata = pageMeta({
  description:
    'Architects and interior designers in Sonipat, working across Delhi NCR. We design new houses, extra floors and interiors in Sonipat, Delhi, Gurugram and Rohtak.',
  previewDescription: 'Architecture and interiors for homes, offices and institutions. Sonipat, working across Delhi NCR.',
  path: '/',
})

// The one project whose picture grows to full screen under the opening. Pick one that is not in
// the scattered pictures (HomeHero) or the project list (ProjectReel), so no picture repeats.
const ZOOM = 'rohtak-residence'

export default function Home() {
  const articles = getArticles()
  const z = getProject(ZOOM)
  const zMeta = z ? [z.city.split(',')[0], z.type, z.visual === 'render' && '3D render'].filter(Boolean).join(' · ') : ''
  return (
    <>
      <HomeHero />
      {z && <ProjectZoom slug={z.slug} name={z.name} meta={zMeta} src={z.images[0].src} alt={z.images[0].alt} />}

      <section id="work" className="home-work">
        <div className="wrap">
          <p className="eyebrow">Projects</p>
          <h2>Houses, extra floors and the rooms inside them</h2>
          <ProjectReel />
          <Link className="more" href="/work">All projects &rarr;</Link>
        </div>
      </section>

      <ServiceIndex />

      {articles.length > 0 && (
        <section className="home-journal">
          <div className="wrap">
            <div className="head"><h2>From the journal</h2><Link className="more" href="/journal">View all articles</Link></div>
            <HScroll label="Journal articles">{articles.map((a) => <ArticleCard key={a.slug} a={a} minimal />)}</HScroll>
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
