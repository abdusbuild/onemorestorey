'use client'
import Image from 'next/image'
import { useState } from 'react'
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

function Grid({ images, idx, open }: { images: Img[]; idx: number[]; open: (k: number) => void }) {
  return (
    <div className={`pgrid n${Math.min(idx.length, 3)}`}>
      {idx.map((k, j) => {
        const m = images[k]
        return (
          <button
            key={m.src}
            type="button"
            className={`pimg ${j === 0 && idx.length !== 2 ? 'lead' : ''} ${m.h > m.w ? 'tall' : ''}`}
            onClick={() => open(k)}
            aria-label={`Open image ${k + 1} of ${images.length}: ${m.alt}`}
          >
            <Image
              src={m.src}
              alt={m.alt}
              width={m.w}
              height={m.h}
              priority={k === 0}
              sizes={j === 0 ? '(max-width: 1240px) 100vw, 1160px' : '(max-width: 860px) 100vw, 580px'}
            />
            <span className="cap">{m.alt}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function ProjectGallery({ images, sections }: { images: Img[]; sections: Project['sections'] }) {
  const [index, setIndex] = useState(-1)
  const all = images.map((_, k) => k)
  return (
    <>
      {sections.length === 0 ? (
        <Grid images={images} idx={all} open={setIndex} />
      ) : (
        sections.map((s) => (
          <section className="story" key={s.title}>
            <div className="stext">
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </div>
            <Grid images={images} idx={s.images.map((n) => n - 1)} open={setIndex} />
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
