// SEO check: every page in sitemap.xml plus the noindex pages, against a running production build.
// Checks status, title/description, canonical, robots, OG/Twitter tags and image alt, one h1 and
// heading order, img alt, and that JSON-LD parses with known types and no ratings/reviews.
//   npm run build && npm run start -- -p 3100
//   npm run check:seo [-- http://localhost:3100]
// Exits 1 if anything fails.
const B = process.argv[2] ?? 'http://localhost:3100'
const sm = await (await fetch(`${B}/sitemap.xml`)).text()
const paths = [...sm.matchAll(/<loc>https:\/\/onemorestorey\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/')
// noindex pages are not in the sitemap: add them, with category pages read from the journal index.
const journal = await (await fetch(`${B}/journal`)).text()
const cats = [...new Set([...journal.matchAll(/href="(\/journal\/category\/[^"]+)"/g)].map((m) => m[1]))]
// A category in the sitemap has 3+ articles and must be indexable; the rest must be noindex
// (isIndexedCategory in lib/journal.ts).
const indexedCats = new Set(cats.filter((c) => paths.includes(c)))
for (const c of cats) if (!paths.includes(c)) paths.push(c)
paths.push('/privacy', '/terms')

const attr = (html, re) => (html.match(re) || [])[1]
const meta = (html, key) => attr(html, new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))
const KNOWN = new Set(['ProfessionalService', 'WebSite', 'CreativeWork', 'BreadcrumbList', 'ListItem', 'Article', 'FAQPage', 'Question', 'Answer', 'Organization', 'Person', 'PostalAddress', 'GeoCoordinates', 'City', 'AdministrativeArea', 'ImageObject', 'Place'])
const REQUIRED = {
  ProfessionalService: ['name', 'url', 'address', 'telephone', 'image', 'logo', 'geo'],
  WebSite: ['name', 'url'],
  CreativeWork: ['name', 'url', 'image', 'creator'],
  BreadcrumbList: ['itemListElement'],
  Article: ['headline', 'image', 'datePublished', 'author', 'publisher'],
  FAQPage: ['mainEntity'],
}
const problems = []
const types = {}

function walk(node, page) {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, page))
  if (!node || typeof node !== 'object') return
  for (const bad of ['aggregateRating', 'review', 'reviews', 'creativeWorkStatus', 'dateCreated'])
    if (bad in node) problems.push(`${page}: JSON-LD has ${bad}`)
  if (node['@type']) {
    for (const t of [].concat(node['@type'])) {
      if (!KNOWN.has(t)) problems.push(`${page}: unknown @type ${t}`)
      types[t] = (types[t] ?? 0) + 1
      for (const k of REQUIRED[t] ?? []) if (node[k] == null) problems.push(`${page}: ${t} missing ${k}`)
    }
  }
  if (node['@type'] === 'BreadcrumbList') {
    node.itemListElement.forEach((it, i) => {
      if (it.position !== i + 1 || !/^https:\/\/onemorestorey\.com/.test(it.item)) problems.push(`${page}: bad breadcrumb item ${JSON.stringify(it)}`)
    })
  }
  for (const v of Object.values(node)) walk(v, page)
}

for (const p of paths) {
  const res = await fetch(B + p, { redirect: 'manual' })
  const html = await res.text()
  const head = html.slice(0, html.indexOf('</head>'))
  const title = attr(head, /<title>([^<]*)<\/title>/)
  const desc = meta(head, 'description')
  const canonical = attr(head, /<link rel="canonical" href="([^"]*)"/)
  const robots = [...head.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1])
  const ogImg = meta(head, 'og:image'), ogW = meta(head, 'og:image:width'), ogH = meta(head, 'og:image:height')
  const tw = meta(head, 'twitter:card'), twImg = meta(head, 'twitter:image'), ogUrl = meta(head, 'og:url'), ogSite = meta(head, 'og:site_name')
  const h = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1])
  const h1 = h.filter((x) => x === 1).length
  const skips = h.filter((x, i) => i > 0 && x > h[i - 1] + 1).length
  const noAlt = [...html.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\salt="/.test(m[0])).length
  const want = `https://onemorestorey.com${p === '/' ? '' : p}`
  if (res.status !== 200) problems.push(`${p}: status ${res.status}`)
  const alt = meta(head, 'og:image:alt') ?? ''
  if (p.startsWith('/work/') || p.startsWith('/journal/') && !p.startsWith('/journal/category/')) {
    const name = attr(head, /<meta property="og:title" content="([^"]*)"/)?.split(/[:|]/)[0].trim()
    if (!/\b(render|photo)\b/i.test(alt) || !alt.toLowerCase().includes(name.toLowerCase())) problems.push(`${p}: og:image:alt "${alt}"`)
  }
  if (canonical !== want) problems.push(`${p}: canonical ${canonical} != ${want}`)
  if (ogUrl !== want) problems.push(`${p}: og:url ${ogUrl}`)
  if (!title || !desc) problems.push(`${p}: missing title/description`)
  if (ogW !== '1200' || ogH !== '630' || !ogImg?.startsWith('https://onemorestorey.com/og/')) problems.push(`${p}: og image ${ogImg} ${ogW}x${ogH}`)
  if (tw !== 'summary_large_image' || !twImg) problems.push(`${p}: twitter ${tw} ${twImg}`)
  if (ogSite !== 'onemorestorey') problems.push(`${p}: og:site_name ${ogSite}`)
  if (h1 !== 1) problems.push(`${p}: ${h1} h1`)
  if (skips) problems.push(`${p}: ${skips} heading level skips (${h.join('')})`)
  if (noAlt) problems.push(`${p}: ${noAlt} img without alt`)
  const shouldNoindex = p === '/privacy' || p === '/terms' || (p.startsWith('/journal/category/') && !indexedCats.has(p))
  if (shouldNoindex !== robots.some((r) => r.includes('noindex'))) problems.push(`${p}: robots ${robots}`)
  if (desc && (desc.length < 70 || desc.length > 170)) problems.push(`${p}: description length ${desc.length}`)
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { walk(JSON.parse(m[1]), p) } catch (e) { problems.push(`${p}: JSON-LD does not parse: ${e.message}`) }
  }
  console.log(`${p}\n  ${title} [${title?.length}]\n  ${desc?.slice(0, 90)}… [${desc?.length}]\n  og ${ogImg?.replace('https://onemorestorey.com', '')}\n  alt ${meta(head, 'og:image:alt')}\n  robots ${robots.join(' / ')}`)
}
console.log('\nJSON-LD types seen:', types)
console.log(problems.length ? `\nPROBLEMS (${problems.length}):\n` + problems.join('\n') : '\nNo problems found.')
process.exitCode = problems.length ? 1 : 0
