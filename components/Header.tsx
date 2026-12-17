'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const links = [['/work', 'Work'], ['/journal', 'Journal'], ['/about', 'About'], ['/contact', 'Contact']] as const

export default function Header() {
  const path = usePathname()
  const home = path === '/'
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (!home) return
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    const id = requestAnimationFrame(on)
    window.addEventListener('scroll', on, { passive: true })
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', on) }
  }, [home])
  const solid = !home || scrolled
  return (
    <header className={`site ${solid ? 'solid' : ''} ${home ? 'over' : ''}`}>
      <div className="wrap">
        <Link className="brand" href="/" aria-label="onemorestorey home"><span aria-hidden />onemorestorey</Link>
        <nav aria-label="Main">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
