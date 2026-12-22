'use client'
import Link from 'next/link'
import { useState } from 'react'
import { services } from '@/lib/services'

// What the studio does, set as one run of large type: "Architecture / Interiors / ...".
// Everything is grey except the service in focus; pointing at, tapping or tabbing to another
// brings it forward and shows its line underneath.
export default function ServiceIndex() {
  const [a, setA] = useState(0)
  return (
    <section className="svc">
      <div className="wrap">
        <p className="eyebrow">What we do</p>
        <ul className="svc-list">
          {services.map(([t], i) => (
            <li key={t}>
              <button type="button" className={i === a ? 'a' : ''} aria-pressed={i === a} onMouseEnter={() => setA(i)} onFocus={() => setA(i)} onClick={() => setA(i)}>
                {t}
              </button>
              {i < services.length - 1 && <span aria-hidden> / </span>}
            </li>
          ))}
        </ul>
        <div className="svc-foot">
          <p aria-live="polite">{services[a][1]}</p>
          <Link className="more" href="/about">About the studio</Link>
        </div>
      </div>
    </section>
  )
}
