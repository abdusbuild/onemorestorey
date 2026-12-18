'use client'
import { useEffect } from 'react'

// Image curtain for the home page projects: each picture opens from the bottom up, once,
// as it scrolls into view, while the photo inside settles from a slight zoom.
// Pictures already on screen when the page loads are left alone, so nothing flashes.
// Without JavaScript, or with Reduce Motion on, the pictures simply show.
export default function ReelReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const els = [...document.querySelectorAll<HTMLElement>('.reel-item .ph')].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92,
    )
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          io.unobserve(el)
          el.classList.add('in')
          // hand the picture back to its normal (hover) styles once the curtain is open
          window.setTimeout(() => el.classList.remove('rv', 'in'), 1900)
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    els.forEach((el) => { el.classList.add('rv'); io.observe(el) })
    return () => { io.disconnect(); els.forEach((el) => el.classList.remove('rv', 'in')) }
  }, [])
  return null
}
