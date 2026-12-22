'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

const links = [['/work', 'Work'], ['/journal', 'Journal'], ['/about', 'About'], ['/contact', 'Contact']] as const

export default function Header() {
  const path = usePathname()
  // The menu remembers the page it was opened on, so it closes by itself on any route change.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === path
  const btn = useRef<HTMLButtonElement>(null)
  // Studio time, as on the reference sites: "Sonipat 4:12 PM". Filled in after load so the
  // server and the browser never disagree about the minute.
  const [time, setTime] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
    const tick = () => setTime(f.format(new Date()).toUpperCase())
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 15000)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [])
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
  return (
    <header className="site">
      <div className="wrap">
        <Link className="brand" href="/" aria-label="onemorestorey home"><span aria-hidden />onemorestorey</Link>
        <span className="clock" aria-hidden>{time && <><span>{time}</span> Sonipat, IN</>}</span>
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
