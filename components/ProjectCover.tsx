'use client'
import Image from 'next/image'
import type { Img } from '@/lib/projects'

// Phones only: the project's first picture, shown right under the title so the page opens on
// an image rather than a screen of text. Tapping it opens the same lightbox as the gallery.
export default function ProjectCover({ img }: { img: Img }) {
  return (
    <button
      type="button"
      className="pcover"
      onClick={() => window.dispatchEvent(new CustomEvent('oms:open-image', { detail: 0 }))}
      aria-label={`Open image 1: ${img.alt}`}
    >
      <Image src={img.src} alt={img.alt} width={img.w} height={img.h} sizes="100vw" loading="eager" fetchPriority="high" />
    </button>
  )
}
