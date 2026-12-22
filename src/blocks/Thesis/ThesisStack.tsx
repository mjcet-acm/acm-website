'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type TransitionEvent } from 'react'

export type Disc = {
  src: string | null
  name: string
}

const listFormat = new Intl.ListFormat('en', { type: 'conjunction' })

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// An inline stack of logo discs for the homepage thesis sentence. The discs
// fan out when the stack scrolls into view, and each click slides the next set
// in from the left. Two lanes alternate so the outgoing set can slide away
// while the incoming one slides in. A stack with nothing more to show is a
// link (when `href` is set) or a labelled image instead of a button.
export function ThesisStack({
  items,
  label,
  href,
  visible = 3,
}: {
  items: Disc[]
  label: string
  href?: string | null
  visible?: number
}) {
  const count = Math.min(visible, items.length)
  const chipRef = useRef<HTMLSpanElement>(null)
  const [laneStarts, setLaneStarts] = useState<[number, number]>([0, 0])
  const [activeLane, setActiveLane] = useState<0 | 1>(0)
  const [turning, setTurning] = useState(false)
  const [fanned, setFanned] = useState(true)

  useEffect(() => {
    const stack = chipRef.current?.firstElementChild
    if (!stack || prefersReducedMotion()) return
    // Only collapse the fan while the stack is still out of view.
    if (stack.getBoundingClientRect().top < window.innerHeight) return

    setFanned(false)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setFanned(true)
      },
      { threshold: 1 },
    )
    observer.observe(stack)
    return () => observer.disconnect()
  }, [])

  const shownStart = laneStarts[activeLane]
  const shownNames = Array.from(
    { length: count },
    (_, slot) => items[(shownStart + slot) % items.length].name,
  )

  function advance() {
    if (turning || items.length <= count) return

    const idleLane = activeLane === 0 ? 1 : 0
    const nextStart = (shownStart + count) % items.length
    setLaneStarts((starts) => {
      const updated: [number, number] = [...starts]
      updated[idleLane] = nextStart
      return updated
    })

    if (prefersReducedMotion()) {
      setActiveLane(idleLane)
    } else {
      setTurning(true)
    }
  }

  function finishTurn(event: TransitionEvent<HTMLSpanElement>) {
    if (event.target !== event.currentTarget) return
    if (event.propertyName !== 'transform') return
    setActiveLane((lane) => (lane === 0 ? 1 : 0))
    setTurning(false)
  }

  const names = listFormat.format(shownNames)
  const stack = {
    className: 'thesis-stack',
    'data-fanned': fanned,
    style: { '--count': count } as CSSProperties,
    title: names,
  }
  const discs = (
    <span className="thesis-window" aria-hidden="true">
      <span
        className="thesis-belt"
        data-state={turning ? 'turning' : 'rest'}
        onTransitionEnd={finishTurn}
      >
        {([0, 1] as const).map((lane) => {
          const isActive = lane === activeLane
          const state = isActive || turning ? 'shown' : 'parked'
          // The incoming lane waits one page to the left of the window.
          const page = isActive ? 0 : 1

          return Array.from({ length: count }, (_, slot) => {
            const item = items[(laneStarts[lane] + slot) % items.length]

            return (
              <span
                className="thesis-disc"
                data-state={state}
                style={
                  {
                    '--slot': slot,
                    '--page': page,
                    '--layer': 10 - slot,
                  } as CSSProperties
                }
                key={`${lane}-${slot}`}
              >
                {item.src ? (
                  <Image src={item.src} alt="" fill sizes="96px" />
                ) : (
                  <span
                    className="grid h-full place-items-center font-sans text-[0.36em] font-semibold tracking-normal text-[var(--navy)]"
                    // The disc on the left covers 40% of this one.
                    style={slot > 0 ? { paddingLeft: '36%' } : undefined}
                  >
                    {initials(item.name)}
                  </span>
                )}
              </span>
            )
          })
        })}
      </span>
    </span>
  )

  return (
    <span className="thesis-chip" ref={chipRef}>
      {items.length > count ? (
        <button
          {...stack}
          type="button"
          aria-label={`${label}: ${names}. Show more.`}
          onClick={advance}
        >
          {discs}
        </button>
      ) : href ? (
        <Link {...stack} href={href} aria-label={`${label}: ${names}`}>
          {discs}
        </Link>
      ) : (
        <span {...stack} role="img" aria-label={`${label}: ${names}`}>
          {discs}
        </span>
      )}
    </span>
  )
}
