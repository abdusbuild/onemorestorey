import Image from 'next/image'
import Link from 'next/link'
import { formatDate, toSlug, type Article } from '@/lib/journal'

export function Meta({ a, link = true }: { a: Article; link?: boolean }) {
  return (
    <p className="jmeta">
      {link ? <Link href={`/journal/category/${toSlug(a.category)}`}>{a.category}</Link> : <span>{a.category}</span>}
      <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time>
      <span>{a.readingTime} min read</span>
    </p>
  )
}

// minimal (home page, journal index): only the picture, the category in small grey type, and the title.
// A big (featured) card keeps its one-line summary.
export default function ArticleCard({ a, big = false, headingLevel = 3, minimal = false }: { a: Article; big?: boolean; headingLevel?: 2 | 3; minimal?: boolean }) {
  const H = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className={['jcard', big && 'jfeat', minimal && 'jmin'].filter(Boolean).join(' ')}>
      <Link className="ph" href={`/journal/${a.slug}`} tabIndex={-1} aria-hidden>
        <Image src={a.coverImage} alt="" fill sizes={big ? '(max-width: 860px) 100vw, 60vw' : '(max-width: 860px) 100vw, 33vw'} preload={big} fetchPriority={big ? 'high' : undefined} />
      </Link>
      <div className="jbody">
        {minimal ? (
          <p className="jmeta">{a.category}</p>
        ) : <Meta a={a} />}
        <H><Link href={`/journal/${a.slug}`}>{a.title}</Link></H>
        {(!minimal || big) && <p className="ex">{a.excerpt}</p>}
        {!minimal && <Link className="more" href={`/journal/${a.slug}`} aria-label={`Read article: ${a.title}`}>Read article</Link>}
      </div>
    </article>
  )
}
