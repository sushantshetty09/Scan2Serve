import { useEffect } from 'react'

/**
 * Adds `is-visible` to every `.reveal` element inside `rootRef` once it scrolls into view.
 * @param {{ current: HTMLElement | null }} rootRef
 */
export const useReveal = (rootRef) => {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const targets = root.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 })
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [rootRef])
}
