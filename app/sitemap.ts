import type { MetadataRoute } from 'next'
import { getArticles, getCategories } from '@/lib/journal'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/work', '/journal', '/about', '/contact', '/privacy', '/terms', ...projects.map((p) => `/work/${p.slug}`), ...getCategories().map((c) => `/journal/category/${c.slug}`)]
  return [
    ...pages.map((path) => ({ url: `${site.url}${path}` })),
    ...getArticles().map((a) => ({ url: `${site.url}/journal/${a.slug}`, lastModified: a.updatedAt ?? a.publishedAt })),
  ]
}
