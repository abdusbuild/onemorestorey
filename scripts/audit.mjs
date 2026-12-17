// Responsive / link / a11y audit. Run against a production server:
//   npm run build && npm run start -- -p 3100
//   node scripts/audit.mjs [baseUrl] [outJson]
// Screenshots go to audit-screenshots/ (gitignored).
import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.argv[2] ?? 'http://localhost:3100'
const OUT = process.argv[3] ?? 'audit-results.json'
const SHOTS = 'audit-screenshots'
const VIEWPORTS = [
  { name: '320', width: 320, height: 640, mobile: true },
  { name: '375', width: 375, height: 812, mobile: true },
  { name: '414', width: 414, height: 896, mobile: true },
  { name: '768', width: 768, height: 1024, mobile: true },
  { name: '1024', width: 1024, height: 768, mobile: false },
  { name: '1280', width: 1280, height: 800, mobile: false },
  { name: '1440', width: 1440, height: 900, mobile: false },
  { name: '1920', width: 1920, height: 1080, mobile: false },
  { name: '844x390', width: 844, height: 390, mobile: true },
]
const SHOT_AT = new Set(['375', '768', '1440'])

async function routes() {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text()
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
  const all = [...new Set(paths), '/this-page-does-not-exist']
  // AUDIT_ROUTES=/a,/b limits the run to the pages affected by a change
  const only = process.env.AUDIT_ROUTES?.split(',')
  return only ? all.filter((p) => only.includes(p)) : all
}

// Runs in the page. Returns a list of findings for this page + viewport.
function inspect({ mobile }) {
  const out = []
  const W = innerWidth
  const vis = (el) => {
    const s = getComputedStyle(el)
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }
  const sel = (el) => {
    let s = el.tagName.toLowerCase()
    if (el.id) s += '#' + el.id
    if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).join('.')
    const p = el.parentElement
    if (p && p !== document.body) {
      let ps = p.tagName.toLowerCase()
      if (p.className && typeof p.className === 'string') ps += '.' + p.className.trim().split(/\s+/).join('.')
      s = ps + ' > ' + s
    }
    return s.slice(0, 120)
  }
  const text = (el) => (el.innerText || el.getAttribute('aria-label') || el.alt || '').trim().replace(/\s+/g, ' ').slice(0, 50)
  const clipped = (el) => {
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      const o = getComputedStyle(a).overflowX
      if (o !== 'visible') return a
    }
    return null
  }

  // 1. horizontal overflow
  const sw = document.documentElement.scrollWidth
  if (sw > W) out.push({ type: 'h-overflow', detail: `document.scrollWidth ${sw} > innerWidth ${W}` })
  // elements poking past the viewport (body has overflow-x:clip, so these are silently cut off)
  const all = [...document.body.querySelectorAll('*')]
  for (const el of all) {
    if (!vis(el) || el.closest('.hp')) continue
    const r = el.getBoundingClientRect()
    if ((r.right > W + 1 || r.left < -1) && !clipped(el)) {
      // only report the outermost offender
      const p = el.parentElement.getBoundingClientRect()
      if (p.right > W + 1 || p.left < -1) continue
      out.push({ type: 'offscreen', el: sel(el), detail: `left ${Math.round(r.left)} right ${Math.round(r.right)} (vw ${W})`, text: text(el) })
    }
  }

  // 2. text overflowing its container
  for (const el of document.body.querySelectorAll('h1,h2,h3,p,a,span,li,dd,dt,label,button,b,summary,time')) {
    if (!vis(el)) continue
    const s = getComputedStyle(el)
    if (s.display === 'inline') continue
    if (el.scrollWidth > el.clientWidth + 1 && s.overflowX === 'visible' && el.clientWidth > 0) {
      out.push({ type: 'text-overflow', el: sel(el), detail: `scrollWidth ${el.scrollWidth} > clientWidth ${el.clientWidth}`, text: text(el) })
    }
  }

  // 3. overlapping interactive elements
  const inter = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary')].filter((e) => vis(e) && !e.closest('.hp,[aria-hidden=true],.yarl__root'))
  const boxes = inter.map((e) => [e, e.getBoundingClientRect()])
  // fixed/sticky header overlaps scrolled content by design: compare it only with itself
  const inHead = (e) => !!e.closest('header.site')
  const rects = (e) => getComputedStyle(e).display === 'inline' ? [...e.getClientRects()] : [e.getBoundingClientRect()]
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a] = boxes[i], [b] = boxes[j]
    if (a.contains(b) || b.contains(a) || inHead(a) !== inHead(b)) continue
    let ix = 0, iy = 0
    for (const p of rects(a)) for (const q of rects(b)) {
      const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
      if (x > 2 && y > 2) { ix = x; iy = y }
    }
    if (ix > 2 && iy > 2) out.push({ type: 'overlap', el: sel(a) + ' ⟷ ' + sel(b), detail: `${Math.round(ix)}x${Math.round(iy)}px`, text: text(a) + ' / ' + text(b) })
  }

  // 4. images: broken, distorted, badly cropped, alt
  for (const img of document.images) {
    const decorative = img.closest('[aria-hidden=true]')
    const alt = img.getAttribute('alt')
    if (alt === null) out.push({ type: 'img-alt-missing', el: sel(img), detail: img.currentSrc })
    else if (!alt.trim() && !decorative) out.push({ type: 'img-alt-empty', el: sel(img), detail: img.currentSrc })
    if (!vis(img)) continue
    if (img.complete && img.naturalWidth === 0) { out.push({ type: 'img-broken', el: sel(img), detail: img.currentSrc }); continue }
    if (!img.naturalWidth) continue
    const r = img.getBoundingClientRect()
    const nat = img.naturalWidth / img.naturalHeight, box = r.width / r.height
    const fit = getComputedStyle(img).objectFit
    if (fit === 'fill' && Math.abs(nat / box - 1) > 0.03) out.push({ type: 'img-distorted', el: sel(img), detail: `natural ${nat.toFixed(2)} vs box ${box.toFixed(2)}`, text: alt })
    if (fit === 'cover') {
      const shown = nat > box ? box / nat : nat / box // fraction of image visible
      if (shown < 0.5) out.push({ type: 'img-cropped', el: sel(img), detail: `only ${Math.round(shown * 100)}% of image visible (natural ${nat.toFixed(2)}, box ${box.toFixed(2)}, ${Math.round(r.width)}x${Math.round(r.height)})`, text: alt })
    }
  }

  // 5. tap targets & font size (mobile)
  if (mobile) {
    for (const [e, r] of boxes) {
      if (e.matches('.hp *')) continue
      // WCAG 2.5.8 inline exception: links inside a sentence
      const s = getComputedStyle(e)
      const inline = s.display === 'inline' && e.parentElement && /^(P|LI|DD|SPAN|LABEL)$/.test(e.parentElement.tagName) && e.parentElement.innerText.trim().length > e.innerText.trim().length + 2
      if (r.width < 44 - 0.5 || r.height < 44 - 0.5) out.push({ type: inline ? 'tap-small-inline' : 'tap-small', el: sel(e), detail: `${Math.round(r.width)}x${Math.round(r.height)}`, text: text(e) })
    }
    const seen = new Set()
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n; (n = tw.nextNode());) {
      const el = n.parentElement
      if (!n.textContent.trim() || !el || seen.has(el) || el.closest('script,style,svg,.hp,.yarl__root')) continue
      seen.add(el)
      if (!vis(el)) continue
      const fs = parseFloat(getComputedStyle(el).fontSize)
      if (fs < 14) out.push({ type: 'font-small', el: sel(el), detail: `${fs}px`, text: n.textContent.trim().slice(0, 40) })
    }
  }

  // 6. headings, semantics
  const h1 = document.querySelectorAll('h1').length
  if (h1 !== 1) out.push({ type: 'h1-count', detail: `${h1} h1 elements` })
  for (const a of document.querySelectorAll('a:not([href])')) out.push({ type: 'a-no-href', el: sel(a), text: text(a) })
  for (const e of document.querySelectorAll('div,span,li,img,figure')) {
    if (e.closest('.yarl__root')) continue
    if (e.hasAttribute('onclick') || (getComputedStyle(e).cursor === 'pointer' && !e.closest('a,button,label,summary'))) out.push({ type: 'fake-button', el: sel(e), text: text(e) })
  }
  for (const e of [...document.querySelectorAll('a[href],button')]) if (vis(e) && !e.closest('[aria-hidden=true]') && !text(e) && !e.querySelector('img[alt]:not([alt=""])')) out.push({ type: 'no-accessible-name', el: sel(e) })
  // focusable elements hidden from assistive tech
  for (const e of document.querySelectorAll('[aria-hidden=true] a[href]:not([tabindex="-1"]),[aria-hidden=true] button:not([tabindex="-1"]),a[aria-hidden=true][href]:not([tabindex="-1"])')) out.push({ type: 'aria-hidden-focusable', el: sel(e) })

  // 7. contrast (AA): text over a solid background
  const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null }
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const bgOf = (el) => {
    for (let a = el; a; a = a.parentElement) {
      const s = getComputedStyle(a)
      if (s.backgroundImage !== 'none') return null // gradient/image: can't compute
      const c = parse(s.backgroundColor)
      if (c && (c[3] === undefined || c[3] > 0.9)) return c
      if (a.querySelector(':scope > img') && a !== el && getComputedStyle(a).position === 'relative') return null // text over an image
    }
    return [255, 255, 255]
  }
  const cseen = new Set()
  const tw2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n; (n = tw2.nextNode());) {
    const el = n.parentElement
    if (!n.textContent.trim() || !el || cseen.has(el) || el.closest('script,style,.hp,.yarl__root,header.site.over:not(.solid)')) continue
    cseen.add(el)
    if (!vis(el)) continue
    const s = getComputedStyle(el)
    const fg = parse(s.color), bg = bgOf(el)
    if (!fg || !bg) continue
    let f = fg
    if (fg[3] !== undefined && fg[3] < 1) f = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]))
    const L1 = lum(f), L2 = lum(bg)
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)
    const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700
    const large = size >= 24 || (size >= 18.66 && bold)
    if (ratio < (large ? 3 : 4.5)) out.push({ type: 'contrast', el: sel(el), detail: `${ratio.toFixed(2)}:1 (${s.color} on rgb(${bg.slice(0, 3).join(',')}), ${size}px)`, text: n.textContent.trim().slice(0, 40) })
  }

  // links for the crawler
  const links = [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.getAttribute('href'), abs: a.href, target: a.target, rel: a.rel, text: text(a) }))
  return { findings: out, links }
}

async function focusCheck(page) {
  // Tab through the page and make sure every stop shows a visible focus indicator.
  const out = []
  await page.locator('body').focus().catch(() => {})
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab')
    const r = await page.evaluate(() => {
      const e = document.activeElement
      if (!e || e === document.body) return null
      const s = getComputedStyle(e)
      const shown = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'
      const b = e.getBoundingClientRect()
      return { tag: e.tagName.toLowerCase(), cls: e.className?.toString?.() ?? '', text: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 40), shown, offscreen: b.bottom < 0 || b.top > innerHeight || b.width === 0 }
    })
    if (!r) break
    if (!r.shown) out.push({ type: 'focus-invisible', el: `${r.tag}.${r.cls}`, text: r.text })
  }
  return out
}

const results = { base: BASE, at: new Date().toISOString(), pages: [], links: {}, external: [] }
const browser = await chromium.launch()
const allLinks = new Map()
fs.mkdirSync(SHOTS, { recursive: true })

for (const route of await routes()) {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile && vp.width < 1000, hasTouch: vp.mobile, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errors = [], failed = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 200)))
    page.on('requestfailed', (r) => { if (!/_rsc=/.test(r.url())) failed.push(`${r.failure()?.errorText} ${r.url()}`) })
    page.on('response', (r) => { if (r.status() >= 400 && r.url() !== `${BASE}${route}`) failed.push(`${r.status()} ${r.url()}`) })
    const res = await page.goto(BASE + route, { waitUntil: 'networkidle' })
    // scroll the whole page so lazy images load
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)) } scrollTo({ top: 0, behavior: 'instant' }) })
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(150)
    const { findings, links } = await page.evaluate(inspect, { mobile: vp.mobile })
    if (vp.name === '1280' || vp.name === '375') findings.push(...(await focusCheck(page)))
    for (const e of errors) findings.push({ type: 'console-error', detail: e })
    for (const f of [...new Set(failed)]) findings.push({ type: 'request-failed', detail: f })
    if (SHOT_AT.has(vp.name)) {
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
      const name = (route === '/' ? 'home' : route.slice(1).replace(/\//g, '_')) + `@${vp.name}.png`
      await page.screenshot({ path: path.join(SHOTS, name), fullPage: true })
    }
    for (const l of links) if (!allLinks.has(l.abs)) allLinks.set(l.abs, { ...l, from: route })
    results.pages.push({ route, vp: vp.name, status: res.status(), findings })
    process.stdout.write(`${route} @${vp.name}: ${findings.length}\n`)
    await ctx.close()
  }
}

// Link crawl
for (const [abs, l] of allLinks) {
  const u = new URL(abs)
  if (u.protocol === 'mailto:' || u.protocol === 'tel:') { results.links[abs] = { status: 'skip', from: l.from }; continue }
  if (u.origin === new URL(BASE).origin) {
    const r = await fetch(abs, { redirect: 'manual' })
    results.links[abs] = { status: r.status, from: l.from }
    if (l.target === '_blank' && !/noopener/.test(l.rel)) results.external.push({ ...l, problem: 'internal _blank without noopener' })
  } else {
    const problems = []
    if (l.target !== '_blank') problems.push('missing target=_blank')
    if (!/noopener/.test(l.rel)) problems.push('missing rel=noopener')
    let status = 'n/a'
    try { status = (await fetch(abs, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10000) })).status } catch (e) { status = 'error: ' + e.message }
    results.links[abs] = { status, from: l.from, external: true }
    if (problems.length) results.external.push({ ...l, problem: problems.join(', ') })
  }
}

await browser.close()
fs.writeFileSync(OUT, JSON.stringify(results, null, 2))
console.log('wrote', OUT)
