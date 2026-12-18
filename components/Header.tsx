'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

const links = [['/work', 'Work'], ['/journal', 'Journal'], ['/about', 'About'], ['/contact', 'Contact']] as const

export default function Header() {
  const path = usePathname()
  const home = path === '/'
  const [scrolled, setScrolled] = useState(false)
  // The menu remembers the page it was opened on, so it closes by itself on any route change.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === path
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!home) return
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    const id = requestAnimationFrame(on)
    window.addEventListener('scroll', on, { passive: true })
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', on) }
  }, [home])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpenOn(null); btn.current?.focus() } }
    window.addEventListener('keydown', onKey)
    // While the phone menu is open the page behind it must not scroll.
    const html = document.documentElement
    const prev = html.style.overflow
    if (window.matchMedia('(max-width: 599px)').matches) html.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); html.style.overflow = prev }
  }, [open])
  const solid = !home || scrolled || open
  return (
    <header className={`site ${solid ? 'solid' : ''} ${home ? 'over' : ''}`}>
      <div className="wrap">
        <Link className="brand" href="/" aria-label="onemorestorey home"><span aria-hidden />onemorestorey</Link>
        <button
          ref={btn}
          type="button"
          className="menu"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpenOn(open ? null : path)}
        >
          <span aria-hidden />
        </button>
        <nav id="site-nav" aria-label="Main" className={open ? 'open' : ''}>
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpenOn(null)} aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
      </div>
      {open && <div className="navshade" aria-hidden onClick={() => setOpenOn(null)} />}
    </header>
  )
}
