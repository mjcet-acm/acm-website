'use client'

import { useEffect, useRef } from 'react'

// Marks its parent section `data-paused` while it is off screen or the tab is hidden,
// so CSS can pause the section's looping animations on a small host.
export function PauseOffscreen() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const section = ref.current?.parentElement
    if (!section) return
    let onScreen = true

    const update = () => {
      section.toggleAttribute('data-paused', !onScreen || document.visibilityState === 'hidden')
    }
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    observer.observe(section)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return <span ref={ref} hidden />
}
