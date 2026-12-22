// Lightbox check on a project page, desktop (1280) and phone (375), in headless Chromium:
// opens, next (keys/button or swipe), zoom, close, Esc, reopen, and no console errors or warnings.
//   npm run check:lightbox [-- http://localhost:3100]
// Exits 1 if anything fails.
import { chromium } from '@playwright/test'

const BASE = process.argv[2] ?? 'http://localhost:3100'
const URL = BASE + '/work/ravi-residence'
let fails = 0
const check = (vp, name, ok, detail = '') => {
  if (!ok) fails++
  console.log(`${ok ? 'PASS' : 'FAIL'} [${vp}] ${name}${detail ? ` (${detail})` : ''}`)
}

const browser = await chromium.launch()
for (const vp of [
  { name: 'desktop 1280', width: 1280, height: 800, mobile: false, opener: '.sheet-pic' },
  { name: 'phone 375', width: 375, height: 812, mobile: true, opener: '.sheet-pic' },
]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`console.${m.type()}: ${m.text()}`) })
  const lightboxCss = []
  page.on('response', (r) => { if (/\.css/.test(r.url())) lightboxCss.push(r.url()) })

  await page.goto(URL, { waitUntil: 'networkidle' })
  const cssBefore = lightboxCss.length
  check(vp.name, 'lightbox not in the DOM before first open', (await page.locator('.yarl__root').count()) === 0)

  const opener = page.locator(vp.opener).first()
  await opener.scrollIntoViewIfNeeded()
  await opener.click()
  const lb = page.locator('.yarl__root')
  await lb.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {})
  check(vp.name, 'opens on click (code-split chunk loads on demand)', await lb.isVisible(), `${lightboxCss.length - cssBefore} css file(s) fetched on open`)
  const counter = () => page.locator('.yarl__counter').innerText().catch(() => '')
  const c0 = await counter()
  check(vp.name, 'starts on image 1', c0.replace(/\s/g, '').startsWith('1/'), c0.replace(/\s+/g, ' '))

  if (vp.mobile) {
    // Touch swipe on the slide.
    const box = await page.locator('.yarl__container').boundingBox()
    const y = box.y + box.height / 2
    await page.mouse.move(box.x + box.width * 0.85, y); await page.mouse.down()
    for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + box.width * (0.85 - 0.06 * i), y)
    await page.mouse.up(); await page.waitForTimeout(800)
    check(vp.name, 'swipe left goes to the next image', (await counter()) !== c0, `${c0.replace(/\s+/g, ' ')} -> ${(await counter()).replace(/\s+/g, ' ')}`)
  } else {
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(700)
    check(vp.name, 'ArrowRight goes to the next image', (await counter()) !== c0, `${c0.replace(/\s+/g, ' ')} -> ${(await counter()).replace(/\s+/g, ' ')}`)
    await page.locator('button[aria-label="Next image"]').click(); await page.waitForTimeout(700)
    check(vp.name, 'Next button advances again', (await counter()).replace(/\s/g, '').startsWith('3/'), (await counter()).replace(/\s+/g, ' '))
  }

  const zoomIn = page.locator('button[aria-label="Zoom in"]')
  await zoomIn.click(); await page.waitForTimeout(600)
  const t = await page.locator('.yarl__slide_current .yarl__slide_wrapper').first().evaluate((e) => getComputedStyle(e).transform).catch(() => 'none')
  check(vp.name, 'zoom in scales the image', t !== 'none' && t !== 'matrix(1, 0, 0, 1, 0, 0)', t)
  await page.locator('button[aria-label="Zoom out"]').click(); await page.waitForTimeout(500)

  await page.locator('button[aria-label="Close"]').click(); await page.waitForTimeout(800)
  check(vp.name, 'close button closes it', !(await lb.isVisible().catch(() => false)))
  check(vp.name, 'page scroll unlocked after close', await page.evaluate(() => getComputedStyle(document.body).overflow !== 'hidden' && getComputedStyle(document.documentElement).overflow !== 'hidden'))

  await opener.click(); await lb.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {})
  check(vp.name, 'reopens after closing', await lb.isVisible())
  await page.keyboard.press('Escape'); await page.waitForTimeout(800)
  check(vp.name, 'Esc closes it', !(await lb.isVisible().catch(() => false)))

  check(vp.name, 'no console errors or warnings', errors.length === 0, errors.join(' | '))
  await ctx.close()
}
await browser.close()
console.log(fails ? `\n${fails} check(s) failed` : '\nAll lightbox checks passed')
process.exit(fails ? 1 : 0)
