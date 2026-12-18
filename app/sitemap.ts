import type { MetadataRoute } from 'next'
import { getArticles, getByCategory, getCategories } from '@/lib/journal'
import { projects } from '@/lib/projects'
import { seo } from '@/lib/seo'
import { site } from '@/lib/site'

// Every indexable page. /privacy and /terms are noindex and left out; draft articles
// ("_" files) never load, so they can't appear here.
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`
  const articles = getArticles()
  const latest = (dates: string[]) => dates.reduce((a, b) => (b > a ? b : a), seo.pagesUpdated)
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
    ...getCategories().map((c) => ({ url: url(`/journal/category/${c.slug}`), lastModified: latest(getByCategory(c.slug).map(articleDate)) })),
    ...articles.map((a) => ({ url: url(`/journal/${a.slug}`), lastModified: articleDate(a) })),
  ]
}
