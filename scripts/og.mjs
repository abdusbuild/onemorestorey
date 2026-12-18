// Share images for link previews (WhatsApp, iMessage, LinkedIn, X, Slack, Instagram DMs):
//   public/og/default.jpg            branded: a render with the onemorestorey mark and name
//   public/og/work/<slug>.jpg        each project's cover (its first image)
//   public/og/journal/<slug>.jpg     each published article's coverImage
// All are JPG, 1200x630, under 300 KB (WhatsApp drops bigger images without a word).
// Run after adding or changing a project or article:  node scripts/og.mjs
// `npm run build` runs scripts/og-check.mjs first and fails if any image is missing the limits.
// A page whose image is missing falls back to default.jpg (see lib/seo.ts).
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import sharp from 'sharp'
import { MAX_BYTES } from './og-check.mjs'

const W = 1200
const H = 630
const out = (rel) => path.join('public', 'og', rel)

/** Re-encode at falling quality until the JPG fits the size limit. */
async function save(img, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  for (let q = 82; q >= 40; q -= 6) {
    const buf = await img.clone().jpeg({ quality: q, progressive: true, mozjpeg: true, chromaSubsampling: '4:2:0' }).toBuffer()
    if (buf.length <= MAX_BYTES) {
      fs.writeFileSync(dest, buf)
      console.log(`${dest}  ${Math.round(buf.length / 1024)} KB  q${q}`)
      return
    }
  }
  throw new Error(`${dest}: still over ${MAX_BYTES / 1024} KB at quality 40`)
}

const cover = (src) => sharp(path.join('public', src)).resize(W, H, { fit: 'cover', position: 'attention' })

/** The home render with a dark fade at the bottom, the mark in white and the studio name beside it. */
async function branded(src) {
  const base = await cover(src).toBuffer()
  const shade = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0.4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></linearGradient></defs>` +
      `<rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  )
  const S = 112
  // mark.png is black on transparent: negate the colour channels to make it white.
  const mark = await sharp('public/img/mark.png')
    .resize(S, S, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .negate({ alpha: false })
    .png()
    .toBuffer()
  // Text in the site's typeface, Archivo (OFL, scripts/fonts/), rendered by sharp's Pango text input.
  // dpi 72 makes the point size equal the pixel size.
  const line = (markup, font, file) =>
    sharp({ text: { text: markup, font, fontfile: path.join('scripts', 'fonts', file), rgba: true, dpi: 72 } }).png().toBuffer({ resolveWithObject: true })
  const name = await line('<span foreground="#ffffff" letter_spacing="-1536">onemorestorey</span>', 'Archivo Bold 66', 'Archivo-Bold.ttf')
  const tag = await line('<span foreground="#ffffffe6">Architecture and interiors · Sonipat, Delhi NCR</span>', 'Archivo 28', 'Archivo-Regular.ttf')
  const pad = 60
  const x = pad + S + 28
  const top = H - pad - S
  return sharp(base).composite([
    { input: shade },
    { input: mark, left: pad, top },
    // Name sits in the upper part of the mark's height, the tagline under it, both left-aligned.
    { input: name.data, left: x, top: top + 2 },
    { input: tag.data, left: x + 2, top: top + 2 + name.info.height + 4 },
  ])
}

const projects = JSON.parse(fs.readFileSync('lib/projects.json', 'utf8'))
const articles = fs
  .readdirSync('content/journal')
  .filter((f) => f.endsWith('.mdx') && !f.startsWith('_'))
  .map((f) => ({ slug: f.replace(/\.mdx$/, ''), cover: matter(fs.readFileSync(path.join('content/journal', f), 'utf8')).data.coverImage }))

// Start clean so deleted projects and articles don't leave images behind.
fs.rmSync(path.join('public', 'og'), { recursive: true, force: true })
await save(await branded('/img/projects/rohtak-residence/01.jpg'), out('default.jpg'))
for (const p of projects) await save(cover(p.images[0].src), out(`work/${p.slug}.jpg`))
for (const a of articles) await save(cover(a.cover), out(`journal/${a.slug}.jpg`))
