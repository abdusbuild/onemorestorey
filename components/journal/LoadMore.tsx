'use client'
import { Children, useState, type ReactNode } from 'react'

/** Every item is in the HTML (so search engines see it); only the display is limited. */
export default function LoadMore({ children, step = 9 }: { children: ReactNode; step?: number }) {
  const items = Children.toArray(children)
  const [shown, setShown] = useState(step)
  return (
    <>
      <div className="jgrid">
        {items.map((c, i) => <div key={i} hidden={i >= shown}>{c}</div>)}
      </div>
      {items.length > shown && (
        <div className="jmore"><button type="button" className="btn" onClick={() => setShown(shown + step)}>Load more articles</button></div>
      )}
    </>
  )
}
