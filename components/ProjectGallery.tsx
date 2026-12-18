'use client'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import Captions from 'yet-another-react-lightbox/plugins/captions'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Fullscreen from 'yet-another-react-lightbox/plugins/fullscreen'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/captions.css'
import 'yet-another-react-lightbox/plugins/counter.css'
import 'yet-another-react-lightbox/plugins/thumbnails.css'
import type { Img, Project } from '@/lib/projects'

// Editorial layout. Each slot is a place on a 12-column grid: [first column, columns spanned,
// picture shape, how far it drops below the top of its row (0-2)]. A row of slots sits side by side.
type Slot = [col: number, span: number, ratio: string, drop: number]
const R = {
  bigSmall: [[1, 7, '4/3', 0], [9, 4, '4/5', 2]],
  squareWide: [[2, 4, '1/1', 1], [7, 6, '3/2', 0]],
  trio: [[1, 4, '3/4', 0], [5, 4, '3/4', 2], [9, 4, '3/4', 1]],
  halves: [[1, 6, '3/2', 0], [7, 6, '3/2', 2]],
  portLand: [[2, 5, '3/4', 0], [8, 5, '4/3', 2]],
  tallPair: [[1, 5, '4/5', 1], [7, 6, '4/5', 0]],
  wide: [[1, 12, '21/9', 0]],
  inset: [[2, 10, '2/1', 0]],
  offset: [[4, 9, '16/9', 0]],
} satisfies Record<string, Slot[]>

// One recipe per project, picked by its place in the list; every second round is mirrored.
const LEADS: Slot[] = [[1, 12, '16/9', 0], [2, 10, '16/9', 0], [1, 12, '2/1', 0], [1, 9, '3/2', 0], [1, 12, '16/9', 0], [3, 10, '16/9', 0], [1, 12, '21/9', 0]]
const RECIPES: Slot[][][] = [
  [R.bigSmall, R.squareWide, R.wide],
  [R.trio, R.inset, R.halves],
  [R.portLand, R.wide, R.bigSmall, R.squareWide],
  [R.halves, R.offset, R.tallPair],
  [R.squareWide, R.trio, R.inset],
  [R.tallPair, R.wide, R.portLand],
  [R.bigSmall, R.halves, R.offset, R.trio],
]

// Returns each picture's slot plus the grid row it sits on (rows are explicit so a mirrored
// row, whose second picture starts left of its first, still stays on one line).
function layout(n: number, variant: number, section: number): [Slot, number][] {
  if (n === 1) return [[[1, 12, 'auto', 0], 1]]
  const v = variant % RECIPES.length
  const mirror = Math.floor(variant / RECIPES.length) % 2 === 1
  const rows = RECIPES[v]
  const out: [Slot, number][] = []
  let left = n
  let line = 1
  const put = (row: Slot[]) => {
    for (const [c, sp, r, d] of row) out.push([[mirror ? 14 - c - sp : c, sp, r, d], line])
    left -= row.length
    line++
  }
  if (n >= 3) put([LEADS[(v + section) % LEADS.length]])
  // Each section starts at a different row, so a project's sections differ from each other too.
  // Two single-picture rows never follow each other, and a single row never takes one of the
  // last two pictures (they read better as a pair).
  let single = n >= 3
  for (let r = section; left > 0; r++) {
    const row = rows[r % rows.length]
    if (row.length === 1 && (single || left === 2)) continue
    single = row.length === 1
    if (row.length <= left) { put(row); continue }
    // Not enough pictures left for this row: use one of the recipe's rows that takes exactly
    // what is left, else a staggered pair, else a single wide picture.
    const fit = rows.find((x) => x.length === left) ?? (left >= 2 ? (rows.find((x) => x.length === 2) ?? R.halves) : R.wide)
    single = fit.length === 1
    put(fit)
  }
  return out
}

function Grid({ images, idx, open, variant, section }: { images: Img[]; idx: number[]; open: (k: number) => void; variant: number; section: number }) {
  const slots = layout(idx.length, variant, section)
  return (
    <div className={`pgrid${idx.length === 1 ? ' solo' : ''}`}>
      {idx.map((k, j) => {
        const m = images[k]
        // A portrait picture in a wide slot would be cropped to a strip: give it a narrower, upright one.
        const [slot, line] = slots[j]
        const [col, span, ratio, drop] = m.h > m.w && slot[1] >= 9 && idx.length > 1 ? [4, 6, '4/5', 0] : slot
        const style = { '--c': `${col} / span ${span}`, '--gr': line, '--r': ratio, '--o': drop } as React.CSSProperties
        return (
          <button
            key={m.src}
            type="button"
            className={k === 0 ? 'pimg first' : 'pimg'}
            style={style}
            onClick={() => open(k)}
            aria-label={`Open image ${k + 1} of ${images.length}: ${m.alt}`}
          >
            <Image
              src={m.src}
              alt={m.alt}
              width={m.w}
              height={m.h}
              priority={k === 0}
              sizes={span >= 9 ? '100vw' : '(max-width: 560px) 100vw, 60vw'}
            />
            <span className="cap">{m.alt}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function ProjectGallery({ images, sections, variant = 0 }: { images: Img[]; sections: Project['sections']; variant?: number }) {
  const [index, setIndex] = useState(-1)
  // The phone-only cover picture above the text (ProjectCover) opens this lightbox too.
  useEffect(() => {
    const on = (e: Event) => setIndex((e as CustomEvent<number>).detail)
    window.addEventListener('oms:open-image', on)
    return () => window.removeEventListener('oms:open-image', on)
  }, [])
  const all = images.map((_, k) => k)
  return (
    <>
      {sections.length === 0 ? (
        <Grid images={images} idx={all} open={setIndex} variant={variant} section={0} />
      ) : (
        sections.map((s, si) => (
          <section className="story" key={s.title}>
            <div className="stext">
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </div>
            <Grid images={images} idx={s.images.map((n) => n - 1)} open={setIndex} variant={variant} section={si} />
          </section>
        ))
      )}
      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        on={{ view: ({ index: i }) => setIndex(i) }}
        slides={images.map((m) => ({ src: m.src, width: m.w, height: m.h, alt: m.alt, description: m.alt }))}
        plugins={[Zoom, Thumbnails, Captions, Counter, Fullscreen]}
        zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true, doubleClickMaxStops: 2 }}
        thumbnails={{ width: 100, height: 66, border: 0, gap: 8, imageFit: 'cover' }}
        captions={{ descriptionTextAlign: 'center' }}
        counter={{ container: { style: { top: 0, bottom: 'unset' } } }}
        carousel={{ finite: images.length < 3 }}
        labels={{ Close: 'Close', Next: 'Next image', Previous: 'Previous image' }}
        styles={{ container: { backgroundColor: 'rgba(12,12,12,.97)' } }}
      />
    </>
  )
}
