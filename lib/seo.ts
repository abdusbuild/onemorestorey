import fs from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import type { Article } from '@/lib/journal'
import { projects, type Project } from '@/lib/projects'
import { site } from '@/lib/site'

// Search and social settings shared by every page. Studio contact details live in lib/site.ts.
export const seo = {
  // Verified from the Google Maps pin for Rishika Galleria, Sonipat.
  geo: { latitude: 28.9960278, longitude: 77.0817119 },
  // Only profiles that exist. TODO: add the Google Business Profile, LinkedIn, Houzz etc. once they are live.
  sameAs: ['https://www.instagram.com/onemorestorey_/'],
  areaServed: ['Sonipat', 'Delhi', 'Gurugram', 'Rohtak'],
  logo: '/icons/icon-512.png',
  // YYYY-MM-DD: when the static pages (home, work, journal, about, contact) last changed. Bump on edits.
  pagesUpdated: '2026-12-18',
  defaultImage: '/og/default.jpg',
  defaultImageAlt: 'onemorestorey: Rohtak Residence render with the studio mark and name',
  defaultTitle: 'Architect in Sonipat and Delhi NCR | onemorestorey',
}

// Link previews: WhatsApp cuts titles past ~60 characters and descriptions past ~110, so stay under both.
const OG_TITLE_MAX = 59
const OG_DESC_MAX = 109

/** "Title | onemorestorey" if that fits in a preview, otherwise the page title alone, shortened if needed. */
export function ogTitle(title?: string) {
  if (!title) return seo.defaultTitle
  const full = `${title} | ${site.name}`
  return full.length <= OG_TITLE_MAX ? full : clip(title, OG_TITLE_MAX)
}

// Every share image is a 1200x630 JPG (scripts/og.mjs makes them, scripts/og-check.mjs enforces it).
const OG = { width: 1200, height: 630, type: 'image/jpeg' }

/** The 1200x630 share image made by scripts/og.mjs, or the branded default one if it hasn't been generated yet. */
export function ogImage(kind: 'work' | 'journal', slug: string) {
  const rel = `/og/${kind}/${slug}.jpg`
  return fs.existsSync(path.join(process.cwd(), 'public', rel)) ? rel : seo.defaultImage
}

type PageMeta = {
  title?: string // omit on the home page to use the root default title
  description: string // search description, up to ~160 characters
  // Link-preview line, under 110 characters. Without one, the description is shortened.
  previewDescription?: string
  path: string // '/' or '/work/x', no trailing slash
  image?: string
  imageAlt?: string
  noindex?: boolean
  type?: 'website' | 'article'
  article?: { publishedTime: string; modifiedTime: string; section: string }
}

/**
 * Title, description, canonical, Open Graph and Twitter card for one page, always together.
 * Next merges metadata shallowly, so a page that set only openGraph.images would otherwise
 * lose the siteName, locale and type set in the root layout.
 */
export function pageMeta({ title, description, previewDescription, path: p, image = seo.defaultImage, imageAlt, noindex, type = 'website', article }: PageMeta): Metadata {
  const shareTitle = ogTitle(title)
  const shareDescription = clip(previewDescription ?? description, OG_DESC_MAX)
  // The fallback image always gets its own alt, even on a page that passed one for its own cover.
  const alt = image === seo.defaultImage ? seo.defaultImageAlt : (imageAlt ?? title ?? site.name)
  const images = [{ url: image, ...OG, alt }]
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: p },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type,
      siteName: site.name,
      locale: 'en_IN',
      url: p,
      title: shareTitle,
      description: shareDescription,
      images,
      ...(article ?? {}),
    },
    twitter: { card: 'summary_large_image', title: shareTitle, description: shareDescription, images },
  }
}

/** Absolute URL on the canonical host. */
export const abs = (p: string) => new URL(p, site.url).toString().replace(/\/$/, '')

export const ids = {
  org: `${site.url}/#organization`,
  website: `${site.url}/#website`,
}

/** Serialise JSON-LD for a <script> tag, escaping "<" so content can't close the tag. */
export const ldJson = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  }
}

const typePhrase: Record<Project['type'], string> = {
  Architecture: 'architecture',
  Interiors: 'interior design',
  Hospitality: 'restaurant interior design',
  Workplace: 'office interior design',
}

/** "Rohtak Residence: architecture in Rohtak". The city is left out when it isn't known. */
export function projectTitle(p: Project) {
  const city = p.city.split(',')[0].trim()
  return `${p.name}: ${typePhrase[p.type]}${city ? ` in ${city}` : ''}`
}

/** The project summary cut to about 155 characters, at a sentence end if possible. */
export function projectDescription(p: Project) {
  return clip(p.summary, 155)
}

export function clip(text: string, max: number) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const sentence = cut.lastIndexOf('. ')
  if (sentence > max * 0.5) return cut.slice(0, sentence + 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'
}

const lcFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/**
 * Share-image alt for a project: "Rohtak Residence: street elevation render", or for photographs
 * "Golden Park: photo of the corner view from the street".
 */
export function projectShareAlt(p: Project) {
  const alt = lcFirst(p.images[0].alt)
  return p.visual === 'photo' ? `${p.name}: photo of the ${alt}` : `${p.name}: ${alt} render`
}

/**
 * Share-image alt for an article: its title plus the cover's alt. If the cover alt doesn't say
 * whether it is a render or a photo, that is taken from the project the image belongs to.
 */
export function articleShareAlt(a: Article) {
  let alt = `${a.title}. Cover: ${a.coverAlt}`
  if (!/\b(render|photo)/i.test(a.coverAlt)) {
    const owner = projects.find((p) => p.images.some((m) => m.src === a.coverImage))
    if (owner) alt += ` (${owner.visual === 'photo' ? 'photo' : 'render'})`
  }
  return alt
}
