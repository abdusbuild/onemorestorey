'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { site } from '@/lib/site'

// Small WhatsApp link fixed to the corner of every page except Contact, on phones and tablets only
// (globals.css hides it on computers). It is left out of Contact,
// where the number is already the first thing on the page.
// It steps aside where it would sit on top of something: over the home hero (on a phone held
// sideways it covered the intro text) and over the footer, which has its own WhatsApp link and
// whose Privacy and Terms links it used to cover.
export default function WhatsAppButton() {
  const path = usePathname()
  const home = path === '/'
  // Only the home page has a hero to clear; elsewhere the button shows straight away.
  const [scrolledPastHero, setPastHero] = useState(false)
  const pastHero = !home || scrolledPastHero
  const [atFooter, setAtFooter] = useState(false)
  useEffect(() => {
    if (!home) return
    const on = () => setPastHero(window.scrollY > window.innerHeight * 0.5)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [home])
  useEffect(() => {
    const f = document.querySelector('footer.site')
    if (!f) return
    const io = new IntersectionObserver(([e]) => setAtFooter(e.isIntersecting))
    io.observe(f)
    return () => io.disconnect()
  }, [path])
  if (path === '/contact') return null
  const hidden = !pastHero || atFooter
  return (
    <a className={`wafloat${hidden ? ' away' : ''}`} href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Message onemorestorey on WhatsApp" aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z"/></svg>
    </a>
  )
}
