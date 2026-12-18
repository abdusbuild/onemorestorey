import Link from 'next/link'
import { site, isPlaceholder } from '@/lib/site'
import { projects } from '@/lib/projects'
import { cacheLife } from 'next/cache'

async function Year() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

const quick = [['/work', 'Work'], ['/journal', 'Journal'], ['/about', 'About'], ['/contact', 'Contact']] as const
const recent = projects.slice(0, 4)
const has = (v: string) => !isPlaceholder(v)

// Line icons for the contact block, drawn in the same stroke style as the FAQ illustration.
const icons = {
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z',
  phone: 'M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z',
  whatsapp: 'M4.5 19.5l1.2-3.9a8.2 8.2 0 1 1 2.9 2.8zM9.2 8.6c.2 2.9 2.7 5.6 5.9 6.1l1-1.4-1.9-.9-.8.9a5 5 0 0 1-2.8-2.8l.9-.8-.9-1.9z',
  mail: 'M3.5 6.5h17v11h-17zM4 7l8 6.2L20 7',
  instagram: 'M7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4zM12 15.6a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2zM17.2 6.8v.01',
}

function Icon({ d }: { d: string }) {
  return (
    <svg className="ficon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div className="ftop">
          <div className="fbrand">
            <Link className="brand" href="/"><span aria-hidden />onemorestorey</Link>
            <p>Architecture and interiors studio based in Sonipat, working across Delhi NCR. Homes, commercial and institutional buildings, and interiors.</p>
          </div>
          <nav aria-label="Quick links">
            <h2>Pages</h2>
            <ul>{quick.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Recent work">
            <h2>Projects</h2>
            <ul>
              {recent.map((p) => <li key={p.slug}><Link href={`/work/${p.slug}`}>{p.name}</Link></li>)}
              <li><Link className="all" href="/work">View all projects</Link></li>
            </ul>
          </nav>
          <div>
            <h2>Studio</h2>
            <address>
              <a href={site.mapUrl} target="_blank" rel="noopener noreferrer"><Icon d={icons.pin} /><span>{site.address},<br />{site.city}</span></a>
              {has(site.phone) && <a href={site.phoneHref}><Icon d={icons.phone} /><span>{site.phone}</span></a>}
              {has(site.phone) && <a href={site.whatsapp} target="_blank" rel="noopener noreferrer"><Icon d={icons.whatsapp} /><span>WhatsApp</span></a>}
              {has(site.email) && <a href={`mailto:${site.email}`}><Icon d={icons.mail} /><span>{site.email}</span></a>}
              {has(site.instagram) && <a href={`https://www.instagram.com/${site.instagram.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer"><Icon d={icons.instagram} /><span>{site.instagram}</span></a>}
            </address>
          </div>
        </div>
        <div className="fbot">
          <span>&copy; <Year /> onemorestorey. All rights reserved.</span>
          <nav aria-label="Legal"><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of use</Link></nav>
        </div>
      </div>
    </footer>
  )
}
