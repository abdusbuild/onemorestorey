// Crops share images to 1200x630 for Open Graph / Twitter cards:
//   public/og/default.jpg            every page without its own image
//   public/og/work/<slug>.jpg        each project's cover (its first image)
//   public/og/journal/<slug>.jpg     each published article's coverImage
// Run after adding or changing a project or article:  node scripts/og.mjs
// A page whose image is missing falls back to default.jpg (see lib/seo.ts), so nothing breaks if you forget.
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import sharp from 'sharp'

const W = 1200
const H = 630
const out = (rel) => path.join('public', 'og', rel)

async function crop(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  await sharp(path.join('public', src))
    .resize(W, H, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 80, progressive: true, mozjpeg: true })
    .toFile(dest)
  console.log(dest)
}

const projects = JSON.parse(fs.readFileSync('lib/projects.json', 'utf8'))
const articles = fs
  .readdirSync('content/journal')
  .filter((f) => f.endsWith('.mdx') && !f.startsWith('_'))
  .map((f) => ({ slug: f.replace(/\.mdx$/, ''), cover: matter(fs.readFileSync(path.join('content/journal', f), 'utf8')).data.coverImage }))

// Start clean so deleted projects and articles don't leave images behind.
fs.rmSync(path.join('public', 'og'), { recursive: true, force: true })
await crop('/img/projects/rohtak-residence/01.jpg', out('default.jpg'))
for (const p of projects) await crop(p.images[0].src, out(`work/${p.slug}.jpg`))
for (const a of articles) await crop(a.cover, out(`journal/${a.slug}.jpg`))
