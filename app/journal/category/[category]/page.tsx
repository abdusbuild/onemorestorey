import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import JournalIndex from '@/components/journal/JournalIndex'
import { getCategories } from '@/lib/journal'
import { breadcrumbs, ldJson, pageMeta } from '@/lib/seo'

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
