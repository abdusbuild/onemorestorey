import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap page legal">
      <h1>Page not found</h1>
      <p>That page doesn&apos;t exist. <Link href="/">Go to the home page</Link> or <Link href="/#work">see the work</Link>.</p>
    </div>
  )
}
