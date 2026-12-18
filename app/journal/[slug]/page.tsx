import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ArticleCard, { Meta } from '@/components/journal/ArticleCard'
import Mdx from '@/components/journal/Mdx'
import { getArticle, getArticles, getNeighbours, getRelated } from '@/lib/journal'
import { site } from '@/lib/site'

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: PageProps<'/journal/[slug]'>): Promise<Metadata> {
  const a = getArticle((await params).slug)
  if (!a) return {}
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/journal/${a.slug}` },
    openGraph: {
      type: 'article',
      title: a.title,
      description: a.excerpt,
      url: `/journal/${a.slug}`,
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt ?? a.publishedAt,
      section: a.category,
      images: [{ url: a.coverImage, alt: a.coverAlt }],
    },
    twitter: { card: 'summary_large_image', title: a.title, description: a.excerpt, images: [a.coverImage] },
  }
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
    image: [`${site.url}${a.coverImage}`],
    datePublished: a.publishedAt,
    dateModified: a.updatedAt ?? a.publishedAt,
    articleSection: a.category,
    mainEntityOfPage: url,
    url,
    author: { '@type': 'Organization', name: site.name, url: site.url },
    publisher: { '@type': 'Organization', name: site.name, url: site.url, logo: { '@type': 'ImageObject', url: `${site.url}/img/mark.png` } },
  }
  return (
    <article className="wrap page jarticle">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/journal">Journal</Link><span aria-hidden="true">/</span><span aria-current="page">{a.title}</span>
      </nav>
      <header className="jhead">
        <Meta a={a} />
        <h1>{a.title}</h1>
        <p className="dek">{a.excerpt}</p>
      </header>
      <figure className="jcover">
        <Image src={a.coverImage} alt={a.coverAlt} fill sizes="100vw" priority />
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
