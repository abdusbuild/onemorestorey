import ProjectCover from '@/components/ProjectCover'
import { statusLabel, type Project } from '@/lib/projects'

// The top of a project page: the name, one large picture, and a narrow column of facts level with
// the foot of the picture. A fact that isn't filled in in projects.json is left out.
// Square and upright pictures get the "tall" layout, which starts them on the text column's edge.
export default function ProjectSheet({ p }: { p: Project }) {
  const img = p.images[0]
  const facts = ([
    ['Location', p.city],
    ['Year', p.facts.year],
    ['Type', p.type],
    ['Client', p.facts.client],
    ['Area', p.facts.area],
    ['Status', statusLabel(p)],
    ['Team', p.facts.team],
    ['Images', p.visual === 'render' ? '3D visualisation' : 'Photograph'],
  ] as const).filter(([, v]) => v)
  return (
    <>
      <div className={img.w / img.h < 1.2 ? 'sheet tall' : 'sheet'} style={{ '--ar': img.w / img.h } as React.CSSProperties}>
        <h1>{p.name}</h1>
        <ProjectCover img={img} />
        <dl>
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
      <div className="sheet-text">
        <p>{p.summary}</p>
        <p className="k small">{p.scope}</p>
      </div>
    </>
  )
}
