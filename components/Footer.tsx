import Link from 'next/link'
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
        <div>Architecture and interiors, Sonipat, Haryana</div>
        <nav aria-label="Legal"><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of use</Link></nav>
        <div>&copy; <Year /> onemorestorey</div>
      </div>
    </footer>
  )
}
