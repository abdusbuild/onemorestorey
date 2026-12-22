import Link from 'next/link'
import ArticleCard from './ArticleCard'
import LoadMore from './LoadMore'
import { getArticles, getByCategory, getCategories, getFeatured } from '@/lib/journal'

export default function JournalIndex({ category }: { category?: { name: string; slug: string } }) {
  const cats = getCategories()
  const featured = category ? undefined : getFeatured()
  const list = (category ? getByCategory(category.slug) : getArticles()).filter((a) => a.slug !== featured?.slug)
  return (
    <div className="wrap page journal">
      <header className="phead">
        <h1>{category ? category.name : 'Journal'}</h1>
        <p>{category
          ? <>Articles filed under {category.name.toLowerCase()}. <Link href="/journal">See all articles</Link>.</>
          : 'Notes on our projects, and on building houses in and around Delhi.'}</p>
      </header>
      {cats.length > 1 && (
        <nav className="filters jcats" aria-label="Journal categories">
          <Link href="/journal" aria-current={!category ? 'page' : undefined}>All</Link>
          {cats.map((c) => (
            <Link key={c.slug} href={`/journal/category/${c.slug}`} aria-current={category?.slug === c.slug ? 'page' : undefined}>{c.name}</Link>
          ))}
        </nav>
      )}
      {featured && <ArticleCard a={featured} big minimal headingLevel={2} />}
      {list.length > 0 && (
        <section aria-label={featured ? 'More articles' : 'Articles'}>
          {featured && <h2 className="eyebrow jsub">More from the journal</h2>}
          <LoadMore>{list.map((a) => <ArticleCard key={a.slug} a={a} minimal headingLevel={featured ? 3 : 2} />)}</LoadMore>
        </section>
      )}
    </div>
  )
}
