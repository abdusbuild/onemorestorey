import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import JournalIndex from '@/components/journal/JournalIndex'
import { getCategories, isIndexedCategory } from '@/lib/journal'
import { breadcrumbs, ldJson, pageMeta } from '@/lib/seo'

// These pages read the slug from the URL and call notFound() for an unknown one. Wrapping that in
// <Suspense> (what the dev insight suggests) would stream a 200 "soft 404" instead of a real 404,
// so the page is allowed to block instead. Every real slug is prerendered by generateStaticParams.
export const instant = false

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }))
}

const find = (slug: string) => getCategories().find((c) => c.slug === slug)

export async function generateMetadata({ params }: PageProps<'/journal/category/[category]'>): Promise<Metadata> {
  const c = find((await params).category)
  if (!c) return {}
  return pageMeta({
    title: `${c.name} | Journal`,
    description: `Journal articles on ${c.name.toLowerCase()} from onemorestorey, an architecture and interior design studio in Sonipat working across Delhi NCR.`,
    path: `/journal/category/${c.slug}`,
    // noindex, follow until the category has 3+ articles (see isIndexedCategory in lib/journal.ts).
    noindex: !isIndexedCategory(c),
  })
}

export default async function Category({ params }: PageProps<'/journal/category/[category]'>) {
  const c = find((await params).category)
  if (!c) notFound()
  const crumbs = breadcrumbs([{ name: 'Journal', path: '/journal' }, { name: c.name, path: `/journal/category/${c.slug}` }])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(crumbs)} />
      <JournalIndex category={c} />
    </>
  )
}
