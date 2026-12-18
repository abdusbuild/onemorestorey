'use client'
import { Children, useState, type ReactNode } from 'react'

/** Every item is in the HTML (so search engines see it); only the display is limited. */
export default function LoadMore({ children, step = 9 }: { children: ReactNode; step?: number }) {
  const items = Children.toArray(children)
  const [shown, setShown] = useState(step)
  const n = Math.min(shown, items.length)
  // Rows of three, but never a lone card at the end: the last cards widen to share their row
  // (4 -> 2 + 2, 5 -> 3 + 2, 7 -> 3 + 2 + 2).
  const rem = n % 3
  const wideFrom = rem === 0 ? n : n - (rem === 1 ? 4 : 2)
  return (
    <>
      <div className="jgrid">
        {items.map((c, i) => <div key={i} hidden={i >= shown} className={i >= wideFrom && i < n ? 'w' : undefined}>{c}</div>)}
      </div>
      {items.length > shown && (
        <div className="jmore"><button type="button" className="btn" onClick={() => setShown(shown + step)}>Load more articles</button></div>
      )}
    </>
  )
}
