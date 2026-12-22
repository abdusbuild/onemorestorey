'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

// The pinned scroll on the home page. The section is several screens tall and its inside
// sticks to the screen while you scroll through it:
//   1. a picture sits small in the middle of a white page, then opens out to fill the screen;
//   2. three short statements slide across it sideways, one at a time, each with a line under it.
// Progress (0 to 1) is written to --p, --e (the opening) and --w (the sideways slide) and CSS does
// the rest. With Reduce Motion on, or before JavaScript runs, it is a plain picture with the three
// statements listed over it.
const POINTS = [
  ['Plot to furniture', 'The same people draw the facade, the plan and the joinery, so the house and its interiors are one design.'],
  ['Seen in 3D first', 'You walk through every project in photoreal 3D before anything is built, while changing your mind is still cheap.'],
  ['One more storey', 'We add floors to houses that are already standing, working with the structure that is there.'],
] as const

const clamp = (n: number) => Math.min(1, Math.max(0, n))

export default function PinnedStory() {
  const ref = useRef<HTMLElement>(null)
  const [on, setOn] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setOn(true)
    let raf = 0
    const set = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const p = clamp(-r.top / (r.height - window.innerHeight))
      const e = clamp(p / 0.28)
      const w = clamp((p - 0.32) / 0.6)
      el.style.setProperty('--e', e.toFixed(4))
      el.style.setProperty('--w', w.toFixed(4))
      setActive(Math.min(POINTS.length - 1, Math.round(w * (POINTS.length - 1))))
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(set) }
    set()
    window.addEventListener('scroll', go, { passive: true })
    window.addEventListener('resize', go)
    return () => { window.removeEventListener('scroll', go); window.removeEventListener('resize', go); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section ref={ref} className={`pin${on ? ' on' : ''}`} aria-label="How the studio works" style={{ '--n': POINTS.length } as React.CSSProperties}>
      <div className="pin-in">
        <div className="pin-ph">
          <Image src="/img/projects/rohtak-residence/01.jpg" alt="Two-storey residence in Rohtak with a deep cantilevered roof, stone cladding and planted balconies" fill sizes="100vw" />
        </div>
        <div className="pin-text">
          <ol className="pin-track">
            {POINTS.map(([t], i) => <li key={t} className={i === active ? 'a' : ''}><h2>{t}</h2></li>)}
          </ol>
          <div className="pin-foot">
            <span className="pin-n">{String(active + 1).padStart(2, '0')} / {String(POINTS.length).padStart(2, '0')}</span>
            <div className="pin-ps">
              {POINTS.map(([t, d], i) => <p key={t} className={i === active ? 'a' : ''}>{d}</p>)}
            </div>
            <span className="pin-lab">The studio</span>
          </div>
        </div>
      </div>
    </section>
  )
}
