import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ArticleCard, { Meta } from '@/components/journal/ArticleCard'
import Mdx from '@/components/journal/Mdx'
import ShareButton from '@/components/ShareButton'
import { getArticle, getArticles, getNeighbours, getRelated } from '@/lib/journal'
import { site } from '@/lib/site'
import { abs, articleShareAlt, breadcrumbs, clip, ids, ldJson, ogImage, pageMeta } from '@/lib/seo'

// These pages read the slug from the URL and call notFound() for an unknown one. Wrapping that in
// <Suspense> (what the dev insight suggests) would stream a 200 "soft 404" instead of a real 404,
// so the page is allowed to block instead. Every real slug is prerendered by generateStaticParams.
export const instant = false

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: PageProps<'/journal/[slug]'>): Promise<Metadata> {
  const a = getArticle((await params).slug)
  if (!a) return {}
  return pageMeta({
    title: a.title,
    description: clip(a.excerpt, 160),
    path: `/journal/${a.slug}`,
    image: ogImage('journal', a.slug),
    imageAlt: articleShareAlt(a),
    type: 'article',
    article: { publishedTime: a.publishedAt, modifiedTime: a.updatedAt ?? a.publishedAt, section: a.category },
  })
}

export default async function ArticlePage({ params }: PageProps<'/journal/[slug]'>) {
  const a = getArticle((await params).slug)
  if (!a) notFound()
  const { newer, older } = getNeighbours(a.slug)
  const related = getRelated(a)
  const url = `${site.url}/journal/${a.slug}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    image: [abs(ogImage('journal', a.slug)), abs(a.coverImage)],
    datePublished: a.publishedAt,
    dateModified: a.updatedAt ?? a.publishedAt,
    articleSection: a.category,
    inLanguage: 'en-IN',
    mainEntityOfPage: url,
    url,
    author: { '@type': 'Organization', '@id': ids.org, name: site.name, url: site.url },
    publisher: { '@id': ids.org },
    isPartOf: { '@id': ids.website },
  }
  const crumbs = breadcrumbs([{ name: 'Journal', path: '/journal' }, { name: a.title, path: `/journal/${a.slug}` }])
  return (
    <article className="wrap page jarticle">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([jsonLd, crumbs])} />
      <div className="crumbbar">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/journal">Journal</Link><span aria-hidden="true">/</span><span aria-current="page">{a.title}</span>
        </nav>
        <ShareButton path={`/journal/${a.slug}`} title={a.title} />
      </div>
      <header className="jhead">
        <Meta a={a} />
        <h1>{a.title}</h1>
        <p className="dek">{a.excerpt}</p>
      </header>
      <figure className="jcover">
        <Image src={a.coverImage} alt={a.coverAlt} fill sizes="100vw" preload fetchPriority="high" />
      </figure>
      <div className="prose">
        <Mdx source={a.body} />
        {a.sources.length > 0 && (
          <aside className="sources" aria-label="Sources">
            <h2>Sources and further reading</h2>
            <ul>{a.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul>
          </aside>
        )}
      </div>
      <nav className="jnav" aria-label="More articles">
        {older ? <Link href={`/journal/${older.slug}`} rel="prev"><span className="k">Previous article</span>{older.title}</Link> : <span />}
        {newer ? <Link className="r" href={`/journal/${newer.slug}`} rel="next"><span className="k">Next article</span>{newer.title}</Link> : <span />}
      </nav>
      {related.length > 0 && (
        <section className="jrelated" aria-labelledby="related">
          <h2 id="related" className="jsub">Related articles</h2>
          <div className="jgrid">{related.map((r) => <ArticleCard key={r.slug} a={r} />)}</div>
        </section>
      )}
    </article>
  )
}
