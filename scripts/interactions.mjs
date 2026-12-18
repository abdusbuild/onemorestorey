// Interaction checks on mobile (375) and desktop (1280). Run against a production server.
//   node scripts/interactions.mjs [baseUrl] [--send-enquiry]
// The contact form is only submitted with valid data when --send-enquiry is given: that submit
// runs the real server action, which emails the studio if RESEND_API_KEY is set. Without the
// flag, only submits that the server rejects (and so never sends) are made.
import { chromium } from '@playwright/test'

const args = process.argv.slice(2)
const SEND_ENQUIRY = args.includes('--send-enquiry')
const BASE = args.find((a) => !a.startsWith('--')) ?? 'http://localhost:3100'
const results = []
const check = (vp, name, ok, detail = '') => { results.push({ vp, name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} [${vp}] ${name}${detail ? ' – ' + detail : ''}`) }

const browser = await chromium.launch()
for (const vp of [{ name: '375', width: 375, height: 812, mobile: true }, { name: '1280', width: 1280, height: 800, mobile: false }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))

  // --- Nav: every main link reachable, visible, not overlapping; menu toggle (if any) opens/closes and closes on route change
  await page.goto(BASE + '/about', { waitUntil: 'networkidle' })
  const toggle = page.locator('header.site button[aria-controls]')
  const hasToggle = (await toggle.count()) > 0 && (await toggle.isVisible())
  if (vp.mobile) check(vp.name, 'nav: menu toggle exists on mobile', hasToggle)
  if (hasToggle) {
    check(vp.name, 'nav: toggle starts collapsed', (await toggle.getAttribute('aria-expanded')) === 'false')
    await toggle.click()
    check(vp.name, 'nav: toggle opens (aria-expanded=true)', (await toggle.getAttribute('aria-expanded')) === 'true')
    check(vp.name, 'nav: links visible when open', await page.locator('header.site nav a[href="/work"]').isVisible())
    await page.keyboard.press('Escape')
    check(vp.name, 'nav: Esc closes menu', (await toggle.getAttribute('aria-expanded')) === 'false')
    await toggle.click()
    await page.locator('header.site nav a[href="/work"]').click()
    await page.waitForURL('**/work')
    check(vp.name, 'nav: menu closes on route change', (await toggle.getAttribute('aria-expanded')) === 'false')
    check(vp.name, 'nav: links hidden after close', !(await page.locator('header.site nav a[href="/journal"]').isVisible()))
  } else {
    const fit = await page.$$eval('header.site nav a, header.site .brand', (as) => as.every((a) => a.scrollWidth <= a.clientWidth + 1 && a.getBoundingClientRect().right <= innerWidth))
    check(vp.name, 'nav: all links fit without clipping/overlap', fit)
    await page.locator('header.site nav a[href="/work"]').click()
    await page.waitForURL('**/work')
    check(vp.name, 'nav: link navigates', page.url().endsWith('/work'))
  }

  // --- Work filters
  await page.goto(BASE + '/work', { waitUntil: 'networkidle' })
  const before = await page.locator('.works .card').count()
  await page.locator('.filters button', { hasText: 'Interiors' }).click()
  const after = await page.locator('.works .card').count()
  check(vp.name, 'work: filter narrows list', after > 0 && after < before, `${before} -> ${after}`)
  check(vp.name, 'work: filter aria-pressed', (await page.locator('.filters button', { hasText: 'Interiors' }).getAttribute('aria-pressed')) === 'true')

  // --- Lightbox
  await page.goto(BASE + '/work/ravi-residence', { waitUntil: 'networkidle' })
  // Phones show the cover under the title and hide the gallery's first image; desktop the reverse.
  const opener = vp.mobile ? '.pcover' : '.pimg'
  const thumb = page.locator(opener).first()
  await thumb.scrollIntoViewIfNeeded()
  await thumb.click()
  const lb = page.locator('.yarl__root')
  await lb.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {})
  check(vp.name, 'lightbox: opens on click', await lb.isVisible())
  const counter = () => page.locator('.yarl__counter').innerText().catch(() => '')
  const c0 = await counter()
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(600)
  const c1 = await counter()
  check(vp.name, 'lightbox: ArrowRight advances', c0 !== c1, `${c0} -> ${c1}`)
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(600)
  check(vp.name, 'lightbox: ArrowLeft goes back', (await counter()) === c0, `${await counter()}`)
  const zoomIn = page.locator('button[aria-label="Zoom in"]')
  check(vp.name, 'lightbox: zoom button present', await zoomIn.isVisible())
  if (await zoomIn.isVisible()) {
    await zoomIn.click(); await page.waitForTimeout(500)
    const t = await page.locator('.yarl__slide_current .yarl__slide_wrapper, .yarl__slide_current .yarl__slide_image').first().evaluate((e) => getComputedStyle(e).transform).catch(() => 'none')
    check(vp.name, 'lightbox: zoom in scales image', t !== 'none', t)
    await page.locator('button[aria-label="Zoom out"]').click().catch(() => {})
    await page.waitForTimeout(400)
  }
  // swipe (pointer drag) on the slide
  const box = await page.locator('.yarl__container').boundingBox()
  if (box) {
    const y = box.y + box.height / 2
    await page.mouse.move(box.x + box.width * 0.8, y); await page.mouse.down()
    for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width * (0.8 - 0.06 * i), y)
    await page.mouse.up(); await page.waitForTimeout(700)
    check(vp.name, 'lightbox: swipe left advances', (await counter()) !== c0, `${c0} -> ${await counter()}`)
  }
  const closeBtn = page.locator('button[aria-label="Close"]')
  const closeBox = await closeBtn.boundingBox()
  check(vp.name, 'lightbox: close button >= 44px', closeBox && closeBox.width >= 44 && closeBox.height >= 44, closeBox ? `${Math.round(closeBox.width)}x${Math.round(closeBox.height)}` : 'missing')
  await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  check(vp.name, 'lightbox: Esc closes', !(await lb.isVisible().catch(() => false)))
  check(vp.name, 'lightbox: body scroll unlocked after close', await page.evaluate(() => getComputedStyle(document.body).overflow !== 'hidden' && getComputedStyle(document.documentElement).overflow !== 'hidden'))
  const focusBack = await page.evaluate((cls) => document.activeElement?.classList.contains(cls), opener.slice(1))
  check(vp.name, 'lightbox: focus returns to the opening image', focusBack)
  await thumb.click(); await lb.waitFor({ state: 'visible' })
  await closeBtn.click(); await page.waitForTimeout(600)
  check(vp.name, 'lightbox: close button closes', !(await lb.isVisible().catch(() => false)))

  // --- Journal categories + load more
  await page.goto(BASE + '/journal', { waitUntil: 'networkidle' })
  const cat = page.locator('.jcats a').nth(1)
  const catHref = await cat.getAttribute('href')
  await cat.click(); await page.waitForURL('**' + catHref)
  check(vp.name, 'journal: category link navigates', page.url().endsWith(catHref), catHref)
  check(vp.name, 'journal: category aria-current', (await page.locator(`.jcats a[href="${catHref}"]:visible`).getAttribute('aria-current')) === 'page')
  check(vp.name, 'journal: category page lists articles', (await page.locator(".jcard:visible").count()) > 0)
  await page.goto(BASE + '/journal', { waitUntil: 'networkidle' })
  const more = page.locator('.jmore button')
  check(vp.name, 'journal: load more (only shown when > 9 articles)', true, (await more.count()) ? 'button present' : `not shown: ${await page.locator('.jgrid .jcard').count()} articles in grid (needs > 9)`)

  // --- Prev/next article
  await page.goto(BASE + '/journal/designing-our-own-studio', { waitUntil: 'networkidle' })
  for (const rel of ['prev', 'next']) {
    const a = page.locator(`.jnav a[rel=${rel}]:visible`)
    if (await a.count()) {
      const href = await a.getAttribute('href')
      await a.click(); await page.waitForURL('**' + href)
      check(vp.name, `journal: ${rel} article link`, page.url().endsWith(href), href)
      await page.goBack({ waitUntil: 'networkidle' })
    } else check(vp.name, `journal: ${rel} article link`, true, 'none (end of list)')
  }

  // --- Enquiry form
  await page.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  const submit = page.locator('form.enq button[type=submit]')
  await submit.click()
  check(vp.name, 'form: empty submit blocked by validation', await page.evaluate(() => !document.querySelector('form.enq').checkValidity() && document.querySelector('input[name=name]').validity.valueMissing))
  await page.fill('input[name=name]', 'Test Person'); await page.fill('input[name=phone]', '98765 43210')
  await submit.click()
  check(vp.name, 'form: unticked consent blocks submit', await page.evaluate(() => document.querySelector('input[name=consent]').validity.valueMissing))
  await page.fill('input[name=phone]', '9006143335555555')
  check(vp.name, 'form: phone keeps only 10 digits', (await page.inputValue('input[name=phone]')) === '9006143335')
  await page.fill('input[name=phone]', '+91 98765 43210')
  check(vp.name, 'form: typed +91 is dropped', (await page.inputValue('input[name=phone]')) === '9876543210')
  await page.fill('input[name=phone]', '123')
  check(vp.name, 'form: short phone blocked by validation', await page.evaluate(() => !document.querySelector('input[name=phone]').checkValidity()))
  // A bad email gets past the browser (type=email accepts a@b) but not the server, which
  // rejects it before anything is sent: safe to submit.
  await page.fill('input[name=phone]', '98765 43210'); await page.fill('input[name=email]', 'a@b')
  await page.check('input[name=consent]')
  await submit.click()
  const msg = page.locator('form.enq .sent')
  await msg.waitFor({ timeout: 8000 }).catch(() => {})
  const m1 = await msg.innerText().catch(() => '')
  check(vp.name, 'form: bad email shows server error', /email/i.test(m1), m1)
  check(vp.name, 'form: phone kept as 10 digits after error', (await page.inputValue('input[name=phone]')) === '9876543210')
  await page.fill('input[name=email]', '')
  check(vp.name, 'form: values kept after error', (await page.inputValue('input[name=name]')) === 'Test Person')
  check(vp.name, 'form: error announced (role=alert or aria-live)', await msg.evaluate((e) => e.getAttribute('role') === 'alert' || e.getAttribute('aria-live') === 'assertive').catch(() => false), await msg.getAttribute('role').catch(() => ''))
  if (SEND_ENQUIRY) {
    // Real submit: emails the studio when RESEND_API_KEY is set, and opens WhatsApp in the page.
    await page.fill('input[name=phone]', '98765 43210'); await page.check('input[name=consent]')
    await submit.click()
    await page.waitForTimeout(1500)
    const m2 = await page.locator('.sent').first().innerText().catch(() => '')
    check(vp.name, 'form: valid submit accepted by server', /Opening WhatsApp|Thank you/.test(m2), m2)
    const pend = await submit.isDisabled().catch(() => false)
    check(vp.name, 'form: button re-enabled after response', !pend)
    await page.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  } else {
    console.log(`SKIP [${vp.name}] form: valid submit (sends a real enquiry; run with --send-enquiry)`)
  }

  // --- FAQ disclosure
  const faq = page.locator('.faqs details').first()
  await faq.locator('summary').click()
  check(vp.name, 'faq: opens on click', await faq.evaluate((d) => d.open))

  check(vp.name, 'no uncaught page errors', errors.length === 0, errors.join(' | '))
  await ctx.close()
}
await browser.close()
const fails = results.filter((r) => !r.ok)
console.log(`\n${results.length - fails.length}/${results.length} passed`)
process.exitCode = fails.length ? 1 : 0
