'use client'
import { useState } from 'react'
import ProjectCard from '@/components/ProjectCard'
import { projects, types } from '@/lib/projects'

export default function WorkGrid() {
  const [cur, setCur] = useState<string>('All')
  const shown = projects.filter((p) => cur === 'All' || p.type === cur)
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {['All', ...types].map((t) => (
          <button key={t} type="button" aria-pressed={t === cur} onClick={() => setCur(t)}>{t}</button>
        ))}
      </div>
      <div className="grid works">{shown.map((p) => <ProjectCard key={p.slug} p={p} headingLevel={2} />)}</div>
    </>
  )
}
