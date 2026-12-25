'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const all = (selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector))

// Lucenta's scroll and pointer effects (MIT, see docs/THIRD_PARTY.md). Each looks for its data
// attribute and does nothing when the page has none; none run under reduced motion.
function start(signal: AbortSignal) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const loop = (frame: () => void) => {
    const run = () => {
      if (signal.aborted) return
      frame()
      requestAnimationFrame(run)
    }
    requestAnimationFrame(run)
  }
  const observe = (
    el: Element,
    onChange: (visible: boolean) => void,
    options?: IntersectionObserverInit,
  ) => {
    const observer = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), options)
    observer.observe(el)
    signal.addEventListener('abort', () => observer.disconnect())
  }

  // Reel: cycles through stacked images.
  for (const reel of all('[data-reel]')) {
    const frames = all('[data-frame]', reel)
    const labels = all('[data-frame-label]', reel)
    if (frames.length < 2) continue
    let index = 0
    let visible = false
    observe(reel, (v) => (visible = v))
    const timer = setInterval(
      () => {
        if (!visible || document.hidden) return
        frames[index].removeAttribute('data-active')
        labels[index]?.removeAttribute('data-active')
        index = (index + 1) % frames.length
        frames[index].setAttribute('data-active', '')
        labels[index]?.setAttribute('data-active', '')
      },
      Number(reel.dataset.reel) || 1400,
    )
    signal.addEventListener('abort', () => clearInterval(timer))
  }

  // Scroll-linked effects: a block that grows to full width, and words that light up one by one.
  const updaters: ((vh: number) => void)[] = [
    ...all('[data-expand]').map((el) => (vh: number) => {
      const p = clamp(1 - (el.getBoundingClientRect().top - vh * 0.1) / (vh * 0.75))
      el.style.setProperty('--p', p.toFixed(4))
    }),
    ...all('[data-words]').map((el) => (vh: number) => {
      const rect = el.getBoundingClientRect()
      const p = clamp((vh * 0.85 - rect.top) / (rect.height + vh * 0.35))
      el.style.setProperty('--p', p.toFixed(4))
    }),
  ]
  if (updaters.length) {
    let queued = false
    const run = () => {
      queued = false
      for (const update of updaters) update(innerHeight)
    }
    const queue = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(run)
    }
    addEventListener('scroll', queue, { passive: true, signal })
    addEventListener('resize', queue, { signal })
    run()
  }

  // Marquee: drifts on its own, speeds up and turns with the scroll.
  for (const marquee of all('[data-marquee]')) {
    const track = marquee.querySelector<HTMLElement>('[data-marquee-track]')
    if (!track) continue
    let x = 0
    let direction = 1
    let boost = 0
    let visible = false
    let previous = scrollY
    observe(marquee, (v) => (visible = v))
    addEventListener(
      'scroll',
      () => {
        const delta = scrollY - previous
        previous = scrollY
        if (delta !== 0) direction = delta > 0 ? 1 : -1
        boost = Math.min(boost + Math.abs(delta) * 0.08, 14)
      },
      { passive: true, signal },
    )
    loop(() => {
      if (!visible || marquee.matches(':hover, :focus-within')) return
      const half = track.scrollWidth / 2
      x -= (0.6 + boost) * direction
      if (x <= -half) x += half
      if (x > 0) x -= half
      track.style.transform = `translate3d(${x}px,0,0)`
      boost *= 0.92
    })
  }

  // Numbers that count up once.
  for (const el of all('[data-count]')) {
    const target = Number(el.dataset.count)
    let done = false
    observe(
      el,
      (visible) => {
        if (!visible || done) return
        done = true
        const began = performance.now()
        const step = (now: number) => {
          const t = signal.aborted ? 1 : clamp((now - began) / 1800)
          el.textContent = String(t < 1 ? Math.round(target * (1 - 2 ** (-10 * t))) : target)
          if (t < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      },
      { threshold: 0.6 },
    )
  }

  // An image that trails the pointer over a list.
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
  for (const list of all('[data-follow]')) {
    const float = list.querySelector<HTMLElement>('[data-follow-float]')
    if (!float) continue
    const images = all('[data-follow-image]', float)
    let [fx, fy, tx, ty, vx] = [0, 0, 0, 0, 0]
    let active = false
    list.addEventListener(
      'pointermove',
      (event) => {
        const rect = list.getBoundingClientRect()
        tx = event.clientX - rect.left
        ty = event.clientY - rect.top
        if (!active) [fx, fy] = [tx, ty]
        const key = (event.target as Element).closest<HTMLElement>('[data-follow-key]')?.dataset
          .followKey
        const match = images.some((image) => image.dataset.followImage === key)
        active = match
        float.toggleAttribute('data-active', match)
        if (match) {
          for (const image of images) {
            image.toggleAttribute('data-active', image.dataset.followImage === key)
          }
        }
      },
      { signal },
    )
    list.addEventListener(
      'pointerleave',
      () => {
        active = false
        float.removeAttribute('data-active')
      },
      { signal },
    )
    loop(() => {
      if (!active) return
      const nx = lerp(fx, tx, 0.14)
      vx = lerp(vx, nx - fx, 0.2)
      fx = nx
      fy = lerp(fy, ty, 0.14)
      float.style.transform = `translate3d(${fx}px, ${fy}px, 0) translate(-50%, -50%) rotate(${clamp(vx * 0.6, -12, 12)}deg)`
    })
  }
}

export function Motion() {
  const pathname = usePathname()
  useEffect(() => {
    const controller = new AbortController()
    start(controller.signal)
    return () => controller.abort()
  }, [pathname])
  return null
}
