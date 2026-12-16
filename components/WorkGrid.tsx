'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { projects, statusLabel, types } from '@/lib/projects'

export default function WorkGrid() {
  const [cur, setCur] = useState<string>('All')
  const shown = projects.filter((p) => cur === 'All' || p.type === cur)
  return (
    <>
      <div className="head">
        <h2>Selected work</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {['All', ...types].map((t) => (
            <button key={t} type="button" aria-pressed={t === cur} onClick={() => setCur(t)}>{t}</button>
          ))}
        </div>
      </div>
      <div className="grid">
        {shown.map((p) => (
          <Link key={p.slug} className="card" href={`/work/${p.slug}`}>
            <div className="ph">
              <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(max-width: 860px) 100vw, 600px" />
            </div>
            <div className="meta">
              <div><h3>{p.name}</h3><div className="k">{[p.type, p.city].filter(Boolean).join(', ')}</div></div>
              <span className={`tag ${p.status === 'Built' ? 'built' : ''}`}>{statusLabel(p)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
