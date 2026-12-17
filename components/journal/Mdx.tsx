import Image from 'next/image'
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import type { ComponentProps } from 'react'
import { projects } from '@/lib/projects'

const sizes = new Map(projects.flatMap((p) => p.images.map((i) => [i.src, i] as const)))

/** <Figure src="/img/..." alt="..." caption="..." /> inside an article. */
export function Figure({ src, alt, caption, width, height }: { src: string; alt: string; caption?: string; width?: number; height?: number }) {
  const known = sizes.get(src)
  return (
    <figure className="jfig">
      <Image src={src} alt={alt} width={width ?? known?.w ?? 1800} height={height ?? known?.h ?? 1200} sizes="(max-width: 900px) 100vw, 900px" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function A({ href = '', ...rest }: ComponentProps<'a'>) {
  if (href.startsWith('/')) return <Link href={href} {...rest} />
  return <a href={href} target="_blank" rel="noopener noreferrer" {...rest} />
}

// Markdown images (![alt](src)) also become figures, with the alt text as caption.
function Img({ src, alt = '' }: ComponentProps<'img'>) {
  return typeof src === 'string' ? <Figure src={src} alt={alt} caption={alt} /> : null
}

export default function Mdx({ source }: { source: string }) {
  return <MDXRemote source={source} components={{ Figure, a: A, img: Img }} />
}
