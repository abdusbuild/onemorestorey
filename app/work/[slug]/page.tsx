import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ProjectGallery from '@/components/ProjectGallery'
import { getProject, projects, statusLabel } from '@/lib/projects'


export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const p = getProject((await params).slug)
  if (!p) return {}
  return { title: p.name, description: p.summary, openGraph: { images: [p.images[0].src] } }
}

export default async function ProjectPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params
  const p = getProject(slug)
  if (!p) notFound()
  const i = projects.indexOf(p)
  const next = projects[(i + 1) % projects.length]
  return (
    <div className="wrap page">
      <Link className="back" href="/work">&larr; All work</Link>
      <div className="ptop">
        <div>
          <div className="k">{[p.type, p.city].filter(Boolean).join(' | ')}</div>
          <h1>{p.name}</h1>
          <p className="desc">{p.summary}</p>
        </div>
        <dl>
          {([
            ['Location', p.city],
            ['Status', statusLabel(p)],
            ['Client', p.facts.client],
            ['Area', p.facts.area],
            ['Year', p.facts.year],
            ['Team', p.facts.team],
          ] as const)
            .filter(([, v]) => v)
            .map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <div className="wide"><dt>Scope</dt><dd>{p.scope}</dd></div>
        </dl>
      </div>
      <p className="k small note">{p.status === 'Design' ? 'Images are 3D visualisations of the design. ' : ''}Click any image to enlarge and zoom.</p>
      <ProjectGallery images={p.images} sections={p.sections} />
      <div className="next"><div className="k">Next project</div><Link href={`/work/${next.slug}`}>{next.name} &rarr;</Link></div>
    </div>
  )
}
