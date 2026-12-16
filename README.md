# onemorestorey website

Next.js 16 (App Router, TypeScript). Pages: home `/`, `/work` with a filter, one page per project (`/work/[slug]`), `/about`, `/contact` with the enquiry form, `/privacy`, `/terms`, plus sitemap and robots.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                   # http://localhost:3000
npm run build && npm start    # production build
```

## Before going live

1. **Studio details:** fill every `[bracketed]` value in `lib/site.ts`. They appear on the contact section, privacy policy and terms, highlighted in blue until replaced.
2. **Projects:** edit `lib/projects.json` (names, cities, scope, descriptions, image captions). Set `"status": "Built"` only for projects that have been built and photographed. Images live in `public/img/projects/<slug>/`, and `01.jpg` is the cover. Project pages open images in a lightbox with zoom.
3. **Studio section:** add founder name, year founded and team size in `app/about/page.tsx` (marked `TODO`).
4. **Enquiry form:** create a free [Resend](https://resend.com) account, verify your domain, and set `RESEND_API_KEY`, `ENQUIRY_TO` and `ENQUIRY_FROM`. Without them the form shows a "not working, please call" message and nothing is lost silently.
5. **Legal:** have a lawyer review `app/privacy/page.tsx` and `app/terms/page.tsx` (written to India's DPDP Act 2023 and DPDP Rules 2025).
6. **Images:** re-render the Rohtak front without the "# NAME" plate on the gate; it's the hero image.

## Deploy

Vercel is the simplest host for Next.js: push this folder to a GitHub repo, import it in Vercel, add the environment variables above, then connect the domain. Set `NEXT_PUBLIC_SITE_URL` to the final domain.
