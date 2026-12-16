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
import type { Img } from '@/lib/projects'

export default function ProjectGallery({ images }: { images: Img[] }) {
  const [index, setIndex] = useState(-1)
  return (
    <>
      <div className={`pgrid n${Math.min(images.length, 3)}`}>
        {images.map((m, k) => (
          <button
            key={m.src}
            type="button"
            className={`pimg ${k === 0 ? 'lead' : ''} ${m.h > m.w ? 'tall' : ''}`}
            onClick={() => setIndex(k)}
            aria-label={`Open image ${k + 1} of ${images.length}: ${m.alt}`}
          >
            <Image
              src={m.src}
              alt={m.alt}
              width={m.w}
              height={m.h}
              priority={k === 0}
              sizes={k === 0 ? '(max-width: 1240px) 100vw, 1160px' : '(max-width: 860px) 100vw, 580px'}
            />
            <span className="cap">{m.alt}</span>
          </button>
        ))}
      </div>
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
