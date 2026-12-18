// Fails the build if any share image in public/og is not a 1200x630 JPG under 300 KB,
// or if a project or published article has none. Runs as `prebuild`; needs no image library.
// Fix a failure with:  node scripts/og.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const MAX_BYTES = 300 * 1024

/** Width and height from a JPEG's SOF marker. */
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null
  let i = 2
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null
    const marker = buf[i + 1]
    const len = buf.readUInt16BE(i + 2)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) }
    i += 2 + len
  }
  return null
}

function check() {
  const dir = path.join('public', 'og')
  const errors = []
  const expected = ['default.jpg']
  for (const p of JSON.parse(fs.readFileSync('lib/projects.json', 'utf8'))) expected.push(`work/${p.slug}.jpg`)
  for (const f of fs.readdirSync('content/journal')) if (f.endsWith('.mdx') && !f.startsWith('_')) expected.push(`journal/${f.replace(/\.mdx$/, '')}.jpg`)
  for (const rel of expected) {
    const file = path.join(dir, rel)
    if (!fs.existsSync(file)) {
      errors.push(`${file}: missing`)
      continue
    }
    const buf = fs.readFileSync(file)
    const size = jpegSize(buf)
    if (!size) errors.push(`${file}: not a JPEG`)
    else if (size.w !== 1200 || size.h !== 630) errors.push(`${file}: ${size.w}x${size.h}, needs 1200x630`)
    if (buf.length > MAX_BYTES) errors.push(`${file}: ${Math.round(buf.length / 1024)} KB, over the 300 KB WhatsApp limit`)
  }
  if (errors.length) {
    console.error(`OG image check failed:\n  ${errors.join('\n  ')}\nRun: node scripts/og.mjs`)
    process.exit(1)
  }
  console.log(`OG images OK: ${expected.length} files, all 1200x630 JPG under 300 KB`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) check()
