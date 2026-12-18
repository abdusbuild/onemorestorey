'use client'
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

// Loaded only when someone opens an image (see ProjectGallery), so the library and its CSS
// stay out of the project page's first load.
export default function ProjectLightbox({ images, index, setIndex }: { images: Img[]; index: number; setIndex: (i: number) => void }) {
  return (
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
  )
}
