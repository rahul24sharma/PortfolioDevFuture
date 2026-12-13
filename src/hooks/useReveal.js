import { useEffect } from 'react'

/**
 * Fades `[data-reveal]` elements in as they enter the viewport.
 * Content is only hidden when index.html added `.reveal-ready` (JS + IntersectionObserver
 * available and no reduced-motion preference), so nothing is stuck invisible without JS.
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement
    if (!root.classList.contains('reveal-ready')) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-revealed')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 },
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el))
    const showAll = () => root.classList.remove('reveal-ready')
    window.addEventListener('beforeprint', showAll)
    return () => {
      io.disconnect()
      window.removeEventListener('beforeprint', showAll)
    }
  }, [])
}
