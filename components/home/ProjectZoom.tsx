'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

export type ZoomProject = { slug: string; name: string; meta: string; src: string; alt: string }

const clamp = (n: number) => Math.min(1, Math.max(0, n))

// One project picture that grows from the middle of the page to fill the screen as you scroll,
// then shows the project's name and a "View project" link. The page scrolls normally: the picture
// is held by position:sticky and only its size follows the scroll, through two CSS variables:
// --e is the opening (0 small, 1 full screen) and --t fades the text in once it is nearly open.
// Both default to 1 in the CSS, so without JavaScript or with Reduce Motion the picture is simply
// full size with its text showing.
export default function ProjectZoom({ slug, name, meta, src, alt }: ZoomProject) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    const stage = el?.firstElementChild as HTMLElement | null
    if (!el || !stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pinnedAt = parseFloat(getComputedStyle(stage).top) || 0 // the header's height
    let raf = 0
    const set = () => {
      raf = 0
      const h = stage.offsetHeight
      const top = el.getBoundingClientRect().top - pinnedAt
      // Opening starts when the section is half a screen away and ends with a little of the
      // sticky travel left, so the full picture holds for a moment before the page moves on.
      const from = h * 0.5
      const to = (el.offsetHeight - h) * 0.75
      const e = clamp((from - top) / (from + to))
      el.style.setProperty('--e', e.toFixed(4))
      el.style.setProperty('--t', clamp((e - 0.8) / 0.2).toFixed(3))
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(set) }
    set()
    window.addEventListener('scroll', go, { passive: true })
    window.addEventListener('resize', go)
    return () => { window.removeEventListener('scroll', go); window.removeEventListener('resize', go); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section ref={ref} className="zoom" aria-label={`Project: ${name}`}>
      <div className="zoom-in">
        <div className="zoom-ph"><Image src={src} alt={alt} fill sizes="(max-aspect-ratio: 4/3) 134vh, 100vw" /></div>
        <div className="zoom-text">
          <div>
            <h2>{name}</h2>
            <p>{meta}</p>
          </div>
          <Link className="zoom-btn" href={`/work/${slug}`} aria-label={`View project: ${name}`}>View project</Link>
        </div>
      </div>
    </section>
  )
}
