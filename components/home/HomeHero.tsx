import Image from 'next/image'
import Link from 'next/link'
import { getProject } from '@/lib/projects'
import Drift from './Drift'

// Home opening: a quiet white screen with the headline in the middle and small project
// pictures scattered around it, a lot of empty space between them. Each picture drifts
// up at its own pace as the page scrolls (Drift), so the white feels deep rather than flat.
// Each spot is [project, left %, top %, width in vw, drift speed, top % on phones (0 = not shown on phones)].
type Spot = [slug: string, x: number, y: number, w: number, s: number, py: number]
const SPOTS: Spot[] = [
  ['sonipat-residence', 5, 12, 15, 0.25, 5],
  ['neelakantha', 40, 4, 11, 0.18, 0],
  ['golden-park', 77, 8, 11.5, 0.32, 3],
  ['urban-residence', 23, 36, 8, 0.5, 0],
  ['rudra-residence', 3, 56, 12, 0.6, 70],
  ['samalkha-residence', 89, 38, 9.5, 0.42, 0],
  ['ravi-residence', 19, 70, 17, 0.45, 84],
  ['studio-office', 50, 74, 10, 0.36, 0],
  ['restaurant-and-bar', 66, 60, 19, 0.55, 68],
]

export default function HomeHero() {
  return (
    <div className="hh">
      <Drift />
      {SPOTS.map(([slug, x, y, w, s, py]) => {
        const p = getProject(slug)
        if (!p) return null
        const img = p.images[0]
        return (
          <Link
            key={slug}
            href={`/work/${slug}`}
            className={`hh-pic${py ? '' : ' hh-wide'}`}
            style={{ '--x': `${x}%`, '--y': `${y}%`, '--py': `${py}%`, '--w': w, '--s': s } as React.CSSProperties}
            tabIndex={-1}
            aria-hidden
          >
            <Image src={img.src} alt="" width={img.w} height={img.h} sizes="(max-width: 860px) 40vw, 20vw" loading="eager" />
          </Link>
        )
      })}
      <div className="hh-mid">
        <h1>Architecture and interiors across Delhi&nbsp;NCR.</h1>
        <p>A studio in Sonipat. We design new houses, add floors to old ones, and do the interiors.</p>
      </div>
    </div>
  )
}
