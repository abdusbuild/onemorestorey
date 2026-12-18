import type { MetadataRoute } from 'next'
import { getArticles, getByCategory, getCategories, isIndexedCategory } from '@/lib/journal'
import { projects } from '@/lib/projects'
import { seo } from '@/lib/seo'
import { site } from '@/lib/site'

// Every indexable page. /privacy, /terms and thin category pages are noindex and left out; draft articles
// ("_" files) never load, so they can't appear here.
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`
  const articles = getArticles()
  // Newest of the dates, never older than `floor` (the date the page's own template last changed).
  const latest = (dates: string[], floor = seo.pagesUpdated) => dates.reduce((a, b) => (b > a ? b : a), floor)
  const articleDate = (a: (typeof articles)[number]) => a.updatedAt ?? a.publishedAt
  const projectsUpdated = latest(projects.map((p) => p.updatedAt))
  const journalUpdated = latest(articles.map(articleDate))

  return [
    { url: url(''), lastModified: latest([projectsUpdated, journalUpdated]) },
    { url: url('/work'), lastModified: projectsUpdated },
    { url: url('/journal'), lastModified: journalUpdated },
    { url: url('/about'), lastModified: seo.pagesUpdated },
    { url: url('/contact'), lastModified: seo.pagesUpdated },
    ...projects.map((p) => ({ url: url(`/work/${p.slug}`), lastModified: p.updatedAt })),
    // Only categories with 3+ articles; thinner ones are noindex (isIndexedCategory in lib/journal.ts).
    ...getCategories().filter(isIndexedCategory).map((c) => ({ url: url(`/journal/category/${c.slug}`), lastModified: latest(getByCategory(c.slug).map(articleDate), '') })),
    ...articles.map((a) => ({ url: url(`/journal/${a.slug}`), lastModified: articleDate(a) })),
  ]
}
