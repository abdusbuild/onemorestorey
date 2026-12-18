import type { Metadata } from 'next'
import Link from 'next/link'

// Next also adds noindex to every 404 response; this makes it explicit.
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <div className="wrap page legal">
      <h1>Page not found</h1>
      <p>That page doesn&apos;t exist. <Link href="/">Go to the home page</Link> or <Link href="/work">see the work</Link>.</p>
    </div>
  )
}
