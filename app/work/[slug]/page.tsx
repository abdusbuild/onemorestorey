import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import HScroll from '@/components/HScroll'
import ProjectCard from '@/components/ProjectCard'
import ProjectGallery from '@/components/ProjectGallery'
import ProjectSheet from '@/components/ProjectSheet'
import ShareButton from '@/components/ShareButton'
import { getProject, projects } from '@/lib/projects'
import { abs, breadcrumbs, ids, ldJson, ogImage, pageMeta, projectDescription, projectShareAlt, projectTitle } from '@/lib/seo'


// These pages read the slug from the URL and call notFound() for an unknown one. Wrapping that in
// <Suspense> (what the dev insight suggests) would stream a 200 "soft 404" instead of a real 404,
// so the page is allowed to block instead. Every real slug is prerendered by generateStaticParams.
export const instant = false

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const p = getProject((await params).slug)
  if (!p) return {}
  return pageMeta({
    title: projectTitle(p),
    description: projectDescription(p),
    path: `/work/${p.slug}`,
    image: ogImage('work', p.slug),
    imageAlt: projectShareAlt(p),
  })
}

export default async function ProjectPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params
  const p = getProject(slug)
  if (!p) notFound()
  // Other projects to look at: up to three of the same type, then other types, in list order after this one.
  const i = projects.indexOf(p)
  const others = [...projects.slice(i + 1), ...projects.slice(0, i)]
  const same = others.filter((o) => o.type === p.type).slice(0, 3)
  const more = [...same, ...others.filter((o) => o.type !== p.type), ...others.filter((o) => o.type === p.type && !same.includes(o))].slice(0, 6)
  // A design, not a claim about the building: no dates, no status, no completion.
  const work = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${abs(`/work/${p.slug}`)}#project`,
    name: p.name,
    headline: projectTitle(p),
    description: p.summary,
    url: abs(`/work/${p.slug}`),
    genre: p.type,
    about: p.scope,
    image: p.images.slice(0, 6).map((m) => abs(m.src)),
    creator: { '@id': ids.org },
    ...(p.city ? { contentLocation: { '@type': 'Place', name: p.city } } : {}),
    isPartOf: { '@id': ids.website },
  }
  const crumbs = breadcrumbs([{ name: 'Work', path: '/work' }, { name: p.name, path: `/work/${p.slug}` }])
  return (
    <div className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([work, crumbs])} />
      <div className="crumbbar">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/work">Work</Link><span aria-hidden="true">/</span><span aria-current="page">{p.name}</span>
        </nav>
        <ShareButton path={`/work/${p.slug}`} title={p.name} />
      </div>
      <ProjectSheet p={p} />
      <p className="k small note">{p.images.length > 1 ? 'Open any image to enlarge and zoom.' : 'Open the image to enlarge and zoom.'}</p>
      <ProjectGallery images={p.images} sections={p.sections} variant={i} />
      <section className="more-work" aria-labelledby="more-h">
        <div className="head"><h2 id="more-h">More projects</h2><Link className="more" href="/work">View all projects</Link></div>
        <HScroll label="More projects">{more.map((o) => <ProjectCard key={o.slug} p={o} />)}</HScroll>
      </section>
    </div>
  )
}
