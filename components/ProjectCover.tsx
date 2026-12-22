'use client'
import Image from 'next/image'
import type { Img } from '@/lib/projects'

// The project's first picture, large at the top of the page (see ProjectSheet).
// Clicking it opens the same lightbox as the gallery.
export default function ProjectCover({ img }: { img: Img }) {
  return (
    <button
      type="button"
      className="sheet-pic"
      onClick={() => window.dispatchEvent(new CustomEvent('oms:open-image', { detail: 0 }))}
      aria-label={`Open image 1: ${img.alt}`}
    >
      <Image src={img.src} alt={img.alt} width={img.w} height={img.h} sizes="(max-width: 860px) 100vw, 75vw" loading="eager" fetchPriority="high" />
    </button>
  )
}
