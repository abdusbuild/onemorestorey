'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { projects, statusLabel } from '@/lib/projects'

// Home page list of every project. On wide screens, hovering or focusing a row
// swaps the picture beside the list; on phones each row carries a small thumbnail.
export default function ProjectIndex() {
  const [cur, setCur] = useState(0)
  return (
    <div className="pindex">
      <ul>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link href={`/work/${p.slug}`} onMouseEnter={() => setCur(i)} onFocus={() => setCur(i)} data-on={i === cur ? '' : undefined}>
              <span className="no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="th"><Image src={p.images[0].src} alt="" width={112} height={84} sizes="112px" /></span>
              <span className="nm">{p.name}</span>
              <span className="ty">{[p.type, p.city.split(',')[0], statusLabel(p)].filter(Boolean).join(' · ')}</span>
              <span className="st">{p.visual === 'photo' ? 'Photo' : <abbr title="3D visualisation">3D</abbr>}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="pv" aria-hidden>
        {projects.map((p, i) => (
          <Image key={p.slug} className={i === cur ? 'on' : ''} src={p.images[0].src} alt="" fill sizes="(max-width: 860px) 1px, 42vw" />
        ))}
      </div>
    </div>
  )
}
