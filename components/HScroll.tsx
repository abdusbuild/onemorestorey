'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'

function Chevron({ dir }: { dir: 'l' | 'r' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === 'l' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
    </svg>
  )
}

// A row that scrolls sideways (swipe, trackpad, or the chevrons at either side), snapping to each item.
export default function HScroll({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [mid, setMid] = useState<number>()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 })
      // centre the chevrons on the pictures, not on the whole card
      const ph = el.querySelector<HTMLElement>('.ph')
      setMid(ph ? ph.offsetHeight / 2 : undefined)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  const go = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const item = el.firstElementChild as HTMLElement | null
    el.scrollBy({ left: dir * (item ? item.offsetWidth + 28 : el.clientWidth * 0.8), behavior: 'smooth' })
  }

  return (
    <div className="hs" style={mid ? ({ '--hs-mid': `${mid}px` } as React.CSSProperties) : undefined}>
      <div className="hs-track" ref={ref} role="region" aria-label={label} tabIndex={0}>{children}</div>
      {!edge.start && <button type="button" className="hs-btn l" onClick={() => go(-1)} aria-label="Previous"><Chevron dir="l" /></button>}
      {!edge.end && <button type="button" className="hs-btn r" onClick={() => go(1)} aria-label="Next"><Chevron dir="r" /></button>}
    </div>
  )
}
