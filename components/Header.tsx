'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function Header() {
  const home = usePathname() === '/'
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
          <Link href="/#work">Work</Link>
          <Link className="hide" href="/#practice">Practice</Link>
          <Link className="hide" href="/#studio">Studio</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </div>
    </header>
  )
}
