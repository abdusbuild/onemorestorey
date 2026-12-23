'use client'
import { useEffect, useRef, useState } from 'react'

// Shares the page's clean address (no tracking query or #hash). Phones and tablets open their own
// share menu; with a mouse the link is copied instead, as desktop share menus are slow and unfamiliar.
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // The clipboard API is missing on plain http (testing on a phone over wifi) and in some in-app browsers.
    const t = document.createElement('textarea')
    t.value = text
    t.readOnly = true
    t.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.append(t)
    const focused = document.activeElement as HTMLElement | null
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    focused?.focus({ preventScroll: true })
    return ok
  }
}

export default function ShareButton({ path, title }: { path: string; title: string }) {
  const [label, setLabel] = useState('Share')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function share() {
    const url = window.location.origin + path
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer:coarse)').matches) {
      try {
        await navigator.share({ title, url })
        return
      } catch (e) {
        // Closing the share menu is not an error; anything else falls back to copying.
        if (e instanceof DOMException && e.name === 'AbortError') return
      }
    }
    setLabel((await copy(url)) ? 'Link copied' : 'Could not copy')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLabel('Share'), 2500)
  }

  return (
    <button type="button" className="share" onClick={share}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" />
      </svg>
      <span aria-live="polite">{label}</span>
    </button>
  )
}
