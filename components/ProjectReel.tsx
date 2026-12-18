import Image from 'next/image'
import Link from 'next/link'
import { getProject } from '@/lib/projects'
import ReelReveal from './ReelReveal'

// Home page projects: a chosen few, picture first, in rows that alternate between one wide
// picture and an uneven pair, so it never reads as a grid of identical cards. Each slot is
// [project, first grid column / span, picture shape]. On a mouse, hovering a picture fades in a dark panel with the name, place,
// type and one line about it (the caption under the picture is then hidden). On touch
// screens there is no hover, so the caption stays under the picture.
type Slot = [slug: string, col: string, ratio: string]
const ROWS: Slot[][] = [
  [['ravi-residence', '1 / -1', '21/9']],
  [['sonipat-residence', '1 / span 7', '1/1'], ['samalkha-residence', '8 / span 5', '4/5']],
  [['neelakantha', '3 / -1', '2/1']],
  [['studio-office', '1 / span 5', '1/1'], ['restaurant-and-bar', '6 / span 7', '4/3']],
  [['saurabh-residence', '1 / span 10', '2/1']],
]

export default function ProjectReel() {
  return (
    <div className="reel">
      {ROWS.map((row, r) => (
        <div className={`reel-row ${row.length === 1 ? 'one' : 'two'}`} key={r}>
          {row.map(([slug, col, ratio]) => {
            const p = getProject(slug)
            if (!p) return null
            const img = p.images[0]
            const city = p.city.split(',')[0]
            const meta = [city, p.type].filter(Boolean).join(' · ')
            // first sentence of the summary, for the hover panel
            const line = (p.summary.match(/^.*?[.!?](?=\s|$)/) ?? [p.summary])[0]
            return (
              <Link key={slug} className="reel-item" href={`/work/${p.slug}`} style={{ '--c': col, '--r': ratio } as React.CSSProperties}>
                <span className="ph">
                  <Image src={img.src} alt={img.alt} fill sizes={row.length === 1 ? '(max-width: 860px) 100vw, 90vw' : '(max-width: 560px) 100vw, (max-width: 860px) 50vw, 55vw'} />
                  <span className="ov" aria-hidden>
                    <span className="ov-in">
                      <span className="ov-name">{p.name}</span>
                      {meta && <span className="ov-meta">{meta}</span>}
                      <span className="ov-line">{line}</span>
                      <span className="ov-btn">View project</span>
                    </span>
                  </span>
                </span>
                <span className="cap"><b>{p.name}</b>{meta}</span>
              </Link>
            )
          })}
        </div>
      ))}
      <ReelReveal />
    </div>
  )
}
