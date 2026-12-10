import { useCallback, useEffect, useRef, type RefCallback } from 'react'
import '@/scroll-reveal.css'

const DURATION = 450
const STEP = 60
const MAX_DELAY = 240
const supported = typeof IntersectionObserver !== 'undefined'
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Fades list items in the first time they enter the viewport (styles in `scroll-reveal.css`).
 * Call the returned function with each item's stable key and pass the result as its `ref`.
 * A key reveals once per hook instance, so filtering, sorting or remounting an item never replays it.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>() {
  const revealed = useRef(new Set<string>())
  const pending = useRef(new Map<T, string>())
  const observer = useRef<IntersectionObserver | null>(null)
  const refs = useRef(new Map<string, RefCallback<T>>())

  useEffect(() => {
    if (!supported) return
    const io = new IntersectionObserver(entries => {
      const entering = entries
        .filter(entry => entry.isIntersecting && pending.current.has(entry.target as T))
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      entering.forEach((entry, index) => {
        const el = entry.target as T
        revealed.current.add(pending.current.get(el)!)
        pending.current.delete(el)
        io.unobserve(el)
        const delay = Math.min(index * STEP, MAX_DELAY)
        el.style.setProperty('--fp-reveal-delay', `${delay}ms`)
        el.dataset.reveal = 'in'
        // Drop the attribute afterwards so the item's own transitions (e.g. hover colours) apply again.
        setTimeout(() => {
          el.removeAttribute('data-reveal')
          el.style.removeProperty('--fp-reveal-delay')
        }, DURATION + delay + 50)
      })
    }, { threshold: 0.1 })
    observer.current = io
    pending.current.forEach((_, el) => io.observe(el))
    return () => {
      io.disconnect()
      observer.current = null
    }
  }, [])

  return useCallback((key: string) => {
    let ref = refs.current.get(key)
    if (!ref) {
      ref = (el: T | null) => {
        if (!el || !supported || revealed.current.has(key)) return
        if (reducedMotion()) {
          revealed.current.add(key)
          return
        }
        el.dataset.reveal = 'pending'
        pending.current.set(el, key)
        observer.current?.observe(el)
        return () => {
          pending.current.delete(el)
          observer.current?.unobserve(el)
        }
      }
      refs.current.set(key, ref)
    }
    return ref
  }, [])
}
