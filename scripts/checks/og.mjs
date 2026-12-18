// Link-preview check: og/twitter tags on every page (lengths, 1200x630 JPEG, alt), and that each
// share image is a 200 image/jpeg under 300 KB with no redirect and not blocked by robots.txt.
// Prints the tags for /, /about, one project and one article.
//   npm run check:og [-- http://localhost:3100]
// Exits 1 if anything fails.
const B = process.argv[2] ?? 'http://localhost:3100'
const PRINT = ['/', '/about', '/work/rohtak-residence', '/journal/adding-a-floor-to-your-house']
const sm = await (await fetch(`${B}/sitemap.xml`)).text()
const paths = [...new Set([...PRINT, ...[...sm.matchAll(/<loc>https:\/\/onemorestorey\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/'), '/privacy', '/terms'])]
const robots = await (await fetch(`${B}/robots.txt`)).text()
const disallowed = [...robots.matchAll(/^Disallow: (.+)$/gm)].map((m) => m[1].trim())
const REQ = ['og:title', 'og:description', 'og:url', 'og:type', 'og:site_name', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt', 'og:image:type', 'twitter:card']
const problems = []
const checkedImages = new Map()

for (const p of paths) {
  const html = await (await fetch(B + p)).text()
  const head = html.slice(0, html.indexOf('</head>'))
  const tags = [...head.matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]+)" content="([^"]*)"/g)].map((m) => [m[1], m[2].replace(/&amp;/g, '&').replace(/&#x27;/g, "'")])
  const get = (k) => tags.find(([t]) => t === k)?.[1]
  for (const k of REQ) if (!get(k)) problems.push(`${p}: missing ${k}`)
  const img = get('og:image') ?? ''
  if (!img.startsWith('https://onemorestorey.com/') || !img.endsWith('.jpg')) problems.push(`${p}: og:image ${img}`)
  if (get('og:image:width') !== '1200' || get('og:image:height') !== '630' || get('og:image:type') !== 'image/jpeg') problems.push(`${p}: image dims/type`)
  if (get('twitter:card') !== 'summary_large_image') problems.push(`${p}: twitter:card`)
  if ((get('og:title') ?? '').length >= 60) problems.push(`${p}: og:title ${get('og:title').length} chars`)
  if ((get('og:description') ?? '').length >= 110) problems.push(`${p}: og:description ${get('og:description').length} chars`)
  // The image must be served from this build as a 200 JPG with no redirect and not blocked by robots.txt.
  const imgPath = img.replace('https://onemorestorey.com', '')
  if (!checkedImages.has(imgPath)) {
    const r = await fetch(B + imgPath, { redirect: 'manual' })
    const bytes = (await r.arrayBuffer()).byteLength
    checkedImages.set(imgPath, `${r.status} ${r.headers.get('content-type')} ${Math.round(bytes / 1024)} KB`)
    if (r.status !== 200 || r.headers.get('content-type') !== 'image/jpeg' || bytes > 300 * 1024) problems.push(`${imgPath}: ${checkedImages.get(imgPath)}`)
    if (disallowed.some((d) => imgPath.startsWith(d))) problems.push(`${imgPath}: blocked by robots.txt`)
  }
  if (PRINT.includes(p)) {
    console.log(`\n${p}`)
    for (const [k, v] of tags) console.log(`  ${k.padEnd(20)} ${v}${k.endsWith('title') || k.endsWith('description') ? `  [${v.length}]` : ''}`)
  }
}
console.log(`\nImages checked (status, type, size):`)
for (const [k, v] of checkedImages) console.log(`  ${k}  ${v}`)
console.log(`\n${paths.length} pages checked. ` + (problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'No problems found.'))
process.exitCode = problems.length ? 1 : 0
