'use client'
import { useEffect } from 'react'

// Feeds the page's scroll position to the home hero as --sy, so each scattered picture can
// drift at its own speed (see .hh-pic in globals.css). Off with Reduce Motion.
export default function Drift() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = document.querySelector<HTMLElement>('.hh')
    if (!el) return
    let raf = 0
    const set = () => {
      raf = 0
      const y = window.scrollY
      if (y < window.innerHeight * 1.5) el.style.setProperty('--sy', String(y))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(set) }
    set()
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  return null
}
