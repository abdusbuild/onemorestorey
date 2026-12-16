import type { MetadataRoute } from 'next'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/privacy', '/terms', ...projects.map((p) => `/work/${p.slug}`)].map((path) => ({ url: `${site.url}${path}` }))
}
