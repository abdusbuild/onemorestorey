import Link from 'next/link'
import { site } from '@/lib/site'
import { cacheLife } from 'next/cache'

async function Year() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <Link className="brand" href="/"><span aria-hidden />onemorestorey</Link>
        <nav aria-label="Footer"><Link href="/work">Work</Link><Link href="/journal">Journal</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of use</Link></nav>
        <address>{site.address}, {site.city}<br /><a href={`mailto:${site.email}`}>{site.email}</a></address>
        <div>&copy; <Year /> onemorestorey</div>
      </div>
    </footer>
  )
}
