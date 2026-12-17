# Responsiveness, links and interaction audit

Audited 2026-12-17 against the production build (`npm run build && npm run start`).
Tools: Playwright/Chromium. Scripts are in the repo so the audit can be re-run:

```
npm run build && npm run start -- -p 3100
node scripts/audit.mjs http://localhost:3100 audit-results.json   # every route x every width, links, a11y
node scripts/interactions.mjs http://localhost:3100               # nav, lightbox, filters, journal, form, FAQ
```

Screenshots of every page at 375, 768 and 1440 are in `audit-screenshots/` (gitignored).

## Phase 1: inventory

**Routes (28):** `/`, `/work`, `/work/[slug]` (14 projects), `/journal`, `/journal/[slug]` (3 articles),
`/journal/category/[category]` (design-notes, studio, process), `/about`, `/contact`, `/privacy`, `/terms`,
404 (`app/not-found.tsx`). Plus `robots.txt`, `sitemap.xml`, `icon.png`, `apple-icon.png`.

**Widths:** 320, 375, 414, 768, 1024, 1280, 1440, 1920 and landscape 844x390, giving 252 page loads.

| Where | Links / controls |
|---|---|
| Header (all pages) | Brand link; Work, Journal, About, Contact. **No mobile menu toggle exists.** |
| Footer (all pages) | Brand; 4 quick links; 4 recent projects + "View all projects"; Google Maps (external, `_blank`); `mailto:`; phone/Instagram hidden while placeholders; Privacy, Terms |
| Home | See the work, Start a project (hero); All projects; 6 project cards; About the studio; Start a project (CTA) |
| About | Start a project, See the work |
| Work | 5 filter `<button>`s (aria-pressed); 14 project cards |
| Project page | Back link; image `<button>`s that open a lightbox (yet-another-react-lightbox: zoom, thumbnails, captions, counter, fullscreen, keyboard, swipe); Next project |
| Journal index / category | Category nav (aria-current); cards (aria-hidden image link, category link, title link, "Read article"); Load more `<button>` (only shown when there are more than 9 articles) |
| Article | Back; category link; MDX links (internal uses `<Link>`, external uses `_blank` + `noopener`); sources (external); Previous/Next article; related cards |
| Contact | Google Maps (external); `mailto:`; enquiry form (name, phone, type, city, message, honeypot, consent checkbox, submit; server action with validation, error and success states); privacy link; 8 FAQ `<details>` |
| Privacy / Terms | `mailto:` links, cross-links |
| 404 | Home, Work |
| Unused | `components/Gallery.tsx` is not imported anywhere |

## Phase 2: what passed

- **Horizontal overflow:** `document.scrollWidth <= innerWidth` on all 28 routes at all 9 widths, and no element extends past the viewport (the honeypot field excepted, on purpose).
- **Images:** none broken, none distorted (no stretched aspect ratios). No 404 images or fonts and no failed requests.
- **Console:** no errors except the expected 404 status of the 404 page itself.
- **Internal links:** all 31 unique links return 200.
- **External links:** all have `target="_blank" rel="noopener noreferrer"`.
- **Headings and images:** exactly one `<h1>` on every page. Every `<img>` has alt text; the only empty alts are on `aria-hidden` duplicate card images.
- **Focus:** a visible focus indicator on every Tab stop, checked at 375 and 1280.
- **Semantics:** no fake buttons; every control is a `<button>` or an `<a href>`.
- **Contrast:** every text on a solid background passes WCAG AA. Captions over photos sit on a dark gradient and were checked by eye.
- **Interactions** (375 and 1280; 57/61 checks pass):
  - Work filters narrow the list and set aria-pressed.
  - Lightbox opens on click and on Enter. Arrow keys and swipe change slides, zoom scales the image, Esc and the Close button (48x48) close it, body scroll unlocks after closing, and focus returns to the image that opened it.
  - Journal category links navigate and set aria-current; prev/next article links work.
  - Form: an empty submit and an unticked consent box are both blocked by browser validation. A short phone number gets the server error, and the typed values are kept. A valid submit reaches the server. Locally it reports "not configured" because `RESEND_API_KEY` is unset, which is expected.
  - FAQ items open.

## Phase 3: issues

Status after Phase 4/5 is in the last column; what was done is under **Phase 4: fixes** below.

Severity: **blocker** = broken or unusable; **major** = clearly wrong on a common device; **minor** = polish or a guideline miss.

| # | Page | Width | Severity | Issue | Cause | Fix | Status |
|---|---|---|---|---|---|---|---|
| 1 | All | 320–414 | **blocker** | The header nav doesn't fit. The four links are squeezed narrower than their text (e.g. "Work" gets a 24px box for 38px of text), so the labels run into each other and "Contact" hits the screen edge. At 320 the brand text overflows too. Brand + links need ~370px at 320. There is no menu toggle, so "nav menu open/close" can't work. | `components/Header.tsx:24-28` (no toggle); `app/globals.css:2` (`*{min-width:0}` lets flex items shrink below their text), `:18-22` | Add a menu `<button>` (aria-expanded, aria-controls) shown below 600px. The nav becomes a full-width drop-down panel that uses the existing tokens and link style. It closes on route change, on Esc and on link tap. Desktop is unchanged. Set `flex:none` on the brand and nav links. | **fixed** |
| 2 | All | 320–768 | major | The header logo mark is squashed to a dot (the 32px mask `<span>` shrinks inside the flex brand link). | `app/globals.css:2`, `:19-20` | `flex:none` on `.brand span` | **fixed** |
| 3 | All (footer) | ≤768 | major | Footer links are 31px tall: quick links, recent work, "View all", address, email. Below the 44px target, and stacked only 4px apart. | `app/globals.css:121-122`, `:125` | At ≤768: links become `min-height:44px`, inline-flex, vertically centred, list gap 0. Rows grow from 35px to 44px; no change on desktop. | **fixed** |
| 4 | `/journal/building-for-the-haryana-sun` | all | major | Broken source link: `https://www.beeindia.gov.in/sites/default/files/BEE_ENS_2024.pdf` returns 404. | `content/journal/building-for-the-haryana-sun.mdx` frontmatter `sources` | **Needs you:** I was told not to edit the `.mdx` files. Please give a working URL, or confirm I may remove the entry. | **not fixed**: needs a URL from you |
| 5 | Project pages (14) | ≤768 | minor | "Next project →" link is 26px tall. | `app/globals.css:151` | `display:inline-block; padding:9px 0` (the larger tap area doesn't change the visible design) | **fixed** |
| 6 | Header (all) | all | minor | Brand link is 32px tall. Nav links at 768+ are 24–46px wide. | `app/globals.css:19`, `:22` | Brand `padding:6px 0`; nav links `padding:12px 4px; margin:0 -4px` | **fixed** |
| 7 | Journal cards, article | ≤768 | minor | Category link in the article meta row is 20px tall. | `app/globals.css:241` | `padding:12px 0; margin:-12px 0` (bigger hit area, same layout) | **fixed** |
| 8 | `/contact` | ≤768 | minor | Email link in the details list is 20px tall. | `app/contact/page.tsx:21`, `app/globals.css:86` | `.contact dd a{display:inline-block;padding:12px 0;margin:-12px 0}` | **fixed** |
| 9 | All | ≤768 | minor | Text under 14px on mobile (13px): footer column headings and bottom bar; legal links; project fact labels (`dt`); project "Click any image…" note; status tags; journal meta (category/date/read time); prev/next labels; contact `dt`; about and hero captions. | `app/globals.css:12, 34, 54, 85, 120, 126, 140, 171, 240, 270` | A single `@media(max-width:768px)` block that raises these from 13px to 14px. Desktop is unchanged. | **fixed** |
| 10 | `/contact` | all | minor | Form errors use `role="status"` (polite), so screen readers may not announce them right away. | `components/EnquiryForm.tsx:34` | `role="alert"` for errors; the success message keeps `role="status"` | **fixed** |
| 11 | Journal cards | ≤768 | minor | Card title links are 24–31px tall. | `components/journal/ArticleCard.tsx:24` | **Won't fix:** each card also has a ≥44px "Read article" link and a full-size image link to the same URL. Padding the title would overlap the category link above it. | accepted |
| 12 | `/contact` | ≤768 | minor | Consent checkbox is 20x20. | `app/globals.css:92` | **Won't fix:** the whole `<label>` (checkbox plus text, ~60px tall) toggles it, so the real target is large. | accepted |
| 13 | Legal, article, 404, contact | ≤768 | minor | Links inside sentences are 15–17px tall. | n/a | **Won't fix:** covered by the inline-link exception in WCAG 2.5.8. | accepted |
| 14 | `/` | 320–414 | minor | The hero photo (4:3) fills a tall portrait screen, so ~38% of it shows. | `app/globals.css:28-29` | **Won't fix:** a deliberate full-bleed `object-fit:cover`; changing it changes the design. The building stays centred and readable (see `home@375.png`). | accepted |
| 15 | `/`, `/work` | ≥768 | minor | The Golden Park photo (portrait) sits in a wide card, so ~42% of it shows. | `app/globals.css:284-288` | **Won't fix:** a design choice in the varied grid. Flagged in case you want to change the cover image in `projects.json`. | accepted |
| 16 | n/a | n/a | minor | `components/Gallery.tsx` is unused dead code. | `components/Gallery.tsx` | Not removed, to stay within scope. Delete it if you don't need it. | info |
| 17 | `/journal` | n/a | info | "Load more" could not be tested live: there are 3 articles and the button appears only above 9. I checked the logic by reading the code. | `components/journal/LoadMore.tsx` | n/a | info |
| 18 | `/journal/building-for-the-haryana-sun` | 375–844x390 | minor | Found after the first fix pass (it had been grouped with the footer links): two links in "Sources and further reading" wrap onto two lines and are 42px tall. | `app/globals.css` (`.sources`) | Hit area grown by 3px top and bottom, with a matching negative margin so the layout doesn't move | **fixed** |

Not issues, recorded so they aren't re-reported:
- `hareda.gov.in/brief-summary-of-ecbc/` failed in Node's `fetch` (a TLS chain problem) but returns 200 with curl. The link is fine.
- With Next 16's route caching, pages you navigate away from stay in the DOM, hidden. That is framework behaviour.

## Phase 4: fixes

| Fix | Files | Notes |
|---|---|---|
| #1, #2: mobile menu | `components/Header.tsx`, `app/globals.css` (header block) | Mobile-first: below 600px the nav is a drop-down panel (white background, `--line` dividers, 52px rows) opened by a 44px icon button (`aria-label="Menu"`, aria-expanded, aria-controls). It closes on route change (the open state is tied to the pathname, so no effect is needed), on link tap, and on Esc (focus returns to the button). The transparent home header turns solid while the menu is open. From 600px the original inline nav is restored unchanged. `flex:none` on the brand, logo mark and links stops them shrinking. |
| #3: footer targets | `app/globals.css` (footer block) | Base (touch): links get 11px vertical padding and a 44px minimum width, with no list gap, so rows are ≥44px. `@media(min-width:769px) and (pointer:fine)` restores the original 4px spacing for mouse users. |
| #5–8, #18: small targets | `app/globals.css` | Bigger hit areas made with padding plus an equal negative margin, so nothing visible moves. Brand: 6px padding (inside the 68px header). Desktop nav links: 4px side padding with negative margin. |
| #9: 13px text | `app/globals.css` | The 11 13px rules are now 14px as the base. One `@media(min-width:769px) and (pointer:fine)` block puts them back to 13px. Phones, tablets and landscape phones get 14px; desktop looks exactly as before. |
| #10: form errors | `components/EnquiryForm.tsx:34` | `role="alert"`. The success message (which replaces the form) keeps `role="status"`. |

The fine-pointer condition was added after the first re-run. A landscape phone (844x390) is wider than 768px, so width alone gave it desktop-sized text and targets.

## Phase 5: final results

- `npm run lint`: 0 errors, 0 warnings. `npx tsc --noEmit`: 0 errors. `npm run build`: passes, 36/36 pages.
- Full re-audit (28 routes x 9 widths = 252 loads): findings dropped from **4,283 to 161**. Everything left is an accepted or info item above (#11–15), the expected 404 status on the 404 page, or the BEE link (#4).
  - Horizontal overflow: none. Text overflowing containers: none (it was 364, all in the header). Overlapping controls: none. Console errors and failed requests: none (apart from the expected 404).
  - Tap targets under 44px on touch screens, excluding the accepted #11–13: **0** (it was 2,298). The 40 left are the accepted #11 and #12.
  - Text under 14px on mobile widths: **0** (it was 1,500).
- Interactions: **65/65 pass** at 375 and 1280. That includes the new menu checks: it exists on mobile, starts collapsed, opens, Esc closes it, it closes on route change, and its links hide after closing.
- Screenshots in `audit-screenshots/` were refreshed by the final run.

### Not fixed

- **#4, broken BEE source link.** The URL is in `content/journal/building-for-the-haryana-sun.mdx`, which I was told not to touch. Replace it with a working URL, or remove that source.
- **#11–15** were accepted on purpose (see the table): redundant journal title links, a checkbox whose whole label is clickable, inline sentence links, and two photo crops that are design choices.
- **Load more** could not be tested live (there are only 3 articles).
