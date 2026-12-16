import Image from 'next/image'
import Link from 'next/link'
import { statusLabel, type Project } from '@/lib/projects'

export default function ProjectCard({ p }: { p: Project }) {
  return (
    <Link className="card" href={`/work/${p.slug}`}>
      <div className="ph">
        <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(max-width: 860px) 100vw, 600px" />
      </div>
      <div className="meta">
        <div><h3>{p.name}</h3><div className="k">{[p.type, p.city].filter(Boolean).join(', ')}</div></div>
        <span className={`tag ${p.status === 'Built' ? 'built' : ''}`}>{statusLabel(p)}</span>
      </div>
    </Link>
  )
}
