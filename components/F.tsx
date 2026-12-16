import { isPlaceholder } from '@/lib/site'

// Renders a site value, highlighted while it is still a placeholder.
export default function F({ v }: { v: string }) {
  return isPlaceholder(v) ? <span className="fill">{v}</span> : <>{v}</>
}
