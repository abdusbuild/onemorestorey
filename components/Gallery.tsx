'use client'
import Image from 'next/image'
import { useRef, useState } from 'react'
import type { Img } from '@/lib/projects'

export default function Gallery({ images, name }: { images: Img[]; name: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const step = (d: number) => {
    const g = ref.current
    const f = g?.firstElementChild as HTMLElement | null
    if (g && f) g.scrollBy({ left: d * (f.offsetWidth + 16), behavior: 'smooth' })
  }
  const onScroll = () => {
    const g = ref.current
    const f = g?.firstElementChild as HTMLElement | null
    if (g && f) setI(Math.round(g.scrollLeft / (f.offsetWidth + 16)))
  }
  return (
    <>
      <div
        className="gal"
        ref={ref}
        tabIndex={0}
        aria-label={`${name} images`}
        onScroll={onScroll}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}
      >
        {images.map((m, k) => (
          <figure key={m.src} className={m.h > m.w ? 'tall' : ''}>
            <Image src={m.src} alt={m.alt} width={m.w} height={m.h} priority={k === 0} sizes="(max-width: 1240px) 88vw, 1100px" />
          </figure>
        ))}
      </div>
      <div className="galnav">
        <span className="k">{i + 1} / {images.length}</span>
        {images.length > 1 && (
          <div>
            <button type="button" aria-label="Previous image" onClick={() => step(-1)}>&larr;</button>
            <button type="button" aria-label="Next image" onClick={() => step(1)}>&rarr;</button>
          </div>
        )}
      </div>
    </>
  )
}
