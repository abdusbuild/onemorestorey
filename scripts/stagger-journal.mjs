// Spreads the launch articles over the days before launch, one a day, keeping their current order
// (newest stays newest): with 4 articles and launch 2027-01-10 they get 01-06, 01-07, 01-08, 01-09.
//   node scripts/stagger-journal.mjs 2027-01-10            show what would change
//   node scripts/stagger-journal.mjs 2027-01-10 --write    change publishedAt in the .mdx files
// Drafts ("_" files) are left alone. Only for the launch set: later articles keep their real dates.
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const [launch, flag] = process.argv.slice(2)
if (!/^\d{4}-\d{2}-\d{2}$/.test(launch ?? '') || Number.isNaN(Date.parse(launch))) {
  console.error('Usage: node scripts/stagger-journal.mjs YYYY-MM-DD [--write]')
  process.exit(1)
}
const DIR = 'content/journal'
const day = (offset) => new Date(Date.parse(launch + 'T00:00:00Z') + offset * 86400000).toISOString().slice(0, 10)

const files = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.mdx') && !f.startsWith('_'))
  .map((f) => {
    const v = matter(fs.readFileSync(path.join(DIR, f), 'utf8')).data.publishedAt
    return { f, date: v instanceof Date ? v.toISOString().slice(0, 10) : String(v) }
  })
  .sort((a, b) => a.date.localeCompare(b.date) || a.f.localeCompare(b.f))

let changed = 0
files.forEach(({ f, date }, i) => {
  const next = day(i - files.length) // oldest gets launch - n, newest launch - 1
  console.log(`${f.padEnd(40)} ${date} -> ${next}${date === next ? '  (unchanged)' : ''}`)
  if (date === next) return
  changed++
  if (flag === '--write') {
    const file = path.join(DIR, f)
    const src = fs.readFileSync(file, 'utf8')
    const out = src.replace(/^publishedAt:\s*["']?\d{4}-\d{2}-\d{2}["']?\s*$/m, `publishedAt: "${next}"`)
    if (out === src) throw new Error(`${file}: could not find publishedAt to replace`)
    fs.writeFileSync(file, out)
  }
})
console.log(changed ? (flag === '--write' ? `\n${changed} file(s) updated.` : `\n${changed} would change. Add --write to apply.`) : '\nNothing to change.')
