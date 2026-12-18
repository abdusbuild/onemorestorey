import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const DIR = path.join(process.cwd(), 'content', 'journal')
const WORDS_PER_MINUTE = 200

export type Source = { title: string; url: string }
export type Article = {
  slug: string
  title: string
  excerpt: string
  category: string
  publishedAt: string
  updatedAt?: string
  coverImage: string
  coverAlt: string
  featured: boolean
  readingTime: number
  sources: Source[]
  body: string
}

/** URL-safe form of a category name: "Design notes" -> "design-notes". */
export const toSlug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** Minutes to read: words in the body (markup stripped) divided by 200, at least 1. */
export function readingTime(body: string) {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`-]/g, ' ')
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

function need(file: string, data: Record<string, unknown>, key: string): string {
  const v = data[key]
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (typeof v !== 'string' || !v.trim()) throw new Error(`content/journal/${file}: frontmatter "${key}" is missing`)
  return v.trim()
}

function load(file: string): Article {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8')
  const { data, content } = matter(raw)
  const date = need(file, data, 'publishedAt')
  if (Number.isNaN(Date.parse(date))) throw new Error(`content/journal/${file}: publishedAt "${date}" is not a date (use YYYY-MM-DD)`)
  const title = need(file, data, 'title')
  return {
    // The file name is the URL: journal/building-for-sonipat-heat.mdx -> /journal/building-for-sonipat-heat
    slug: file.replace(/\.mdx$/, ''),
    title,
    excerpt: need(file, data, 'excerpt'),
    category: need(file, data, 'category'),
    publishedAt: date,
    updatedAt: data.updatedAt ? need(file, data, 'updatedAt') : undefined,
    coverImage: need(file, data, 'coverImage'),
    coverAlt: typeof data.coverAlt === 'string' ? data.coverAlt : title,
    featured: data.featured === true,
    readingTime: typeof data.readingTime === 'number' ? data.readingTime : readingTime(content),
    sources: Array.isArray(data.sources) ? (data.sources as Source[]) : [],
    body: content,
  }
}

let cache: Article[] | undefined
/** Every article, newest first. Files starting with "_" are drafts and are skipped. */
export function getArticles(): Article[] {
  if (cache && process.env.NODE_ENV === 'production') return cache
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.mdx') && !f.startsWith('_')) : []
  cache = files.map(load).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  return cache
}

export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug)

/** The article marked featured: true (newest if several), otherwise the newest article. */
export const getFeatured = () => getArticles().find((a) => a.featured) ?? getArticles()[0]

export function getCategories() {
  const map = new Map<string, number>()
  for (const a of getArticles()) map.set(a.category, (map.get(a.category) ?? 0) + 1)
  return [...map].map(([name, count]) => ({ name, slug: toSlug(name), count }))
}

// Thin pages: a category page is only worth indexing once it lists a few articles. Below this it
// is noindex, follow and left out of sitemap.xml; it is re-enabled automatically when a category
// reaches 3 or more published articles.
export const MIN_ARTICLES_TO_INDEX_CATEGORY = 3
export const isIndexedCategory = (c: { count: number }) => c.count >= MIN_ARTICLES_TO_INDEX_CATEGORY

export const getByCategory = (catSlug: string) => getArticles().filter((a) => toSlug(a.category) === catSlug)

/** Same category first, then the most recent others. */
export function getRelated(a: Article, n = 3) {
  const rest = getArticles().filter((x) => x.slug !== a.slug)
  return [...rest.filter((x) => x.category === a.category), ...rest.filter((x) => x.category !== a.category)].slice(0, n)
}

/** prev = older article, next = newer article. */
export function getNeighbours(slug: string) {
  const all = getArticles()
  const i = all.findIndex((a) => a.slug === slug)
  return { newer: i > 0 ? all[i - 1] : undefined, older: i >= 0 && i < all.length - 1 ? all[i + 1] : undefined }
}

export const formatDate = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
