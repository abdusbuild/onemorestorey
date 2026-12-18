import Image from 'next/image'
import Link from 'next/link'
import { statusLabel, type Project } from '@/lib/projects'

// headingLevel 2 where the cards sit straight under the page's h1 (the Work page), 3 under a section h2.
export default function ProjectCard({ p, headingLevel = 3 }: { p: Project; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <Link className="card" href={`/work/${p.slug}`}>
      <div className="ph">
        <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(max-width: 860px) 100vw, 66vw" />
      </div>
      <div className="meta">
        <div><H>{p.name}</H><div className="k">{[p.type, p.city].filter(Boolean).join(', ')}</div></div>
        {p.status && <span className="tag built">{statusLabel(p)}</span>}
      </div>
    </Link>
  )
}
