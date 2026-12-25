'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { SearchIcon } from 'lucide-react'

import { MobileNav } from './MobileNav'
import type { NavItem } from './navItems'

type HeaderTone = 'overlay' | 'dark' | 'light'

// Sections mark themselves with data-header-tone; the fixed header takes the
// tone of whichever section sits under its midline, and is light elsewhere.
export const HeaderClient: React.FC<{ items: NavItem[] }> = ({ items }) => {
  const headerRef = useRef<HTMLElement>(null)
  // Every page opens on an overlay hero, so the first paint matches it before scripts run.
  const [tone, setTone] = useState<HeaderTone>('overlay')
  const [hidden, setHidden] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    let frame = 0
    let lastY = window.scrollY

    function update() {
      frame = 0
      const header = headerRef.current
      if (!header) return

      const y = window.scrollY
      if (Math.abs(y - lastY) > 4) {
        setHidden(y > lastY && y > 240)
        lastY = y
      }

      const probe = header.offsetTop + header.offsetHeight / 2
      let next: HeaderTone = 'light'
      for (const section of document.querySelectorAll<HTMLElement>('[data-header-tone]')) {
        const rect = section.getBoundingClientRect()
        if (rect.top <= probe && rect.bottom > probe) {
          next = section.dataset.headerTone as HeaderTone
          break
        }
      }
      setTone(next)
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [pathname])

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="site-header" data-tone={tone} data-hidden={hidden || undefined} ref={headerRef}>
      <div className="container-wide nav-shell">
        <Link className="brand" href="/" aria-label="MJCET ACM Student Chapter home">
          {/* eslint-disable @next/next/no-img-element */}
          <img className="brand-logo-white" src="/logo-white.png" alt="" width={233} height={120} />
          <img className="brand-logo-navy" src="/logo-navy.png" alt="" width={233} height={120} />
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {items.map((item) => (
            <Link
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              className={item.highlight ? 'nav-cta' : undefined}
              href={item.href}
              key={item.href}
              {...(item.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
            >
              {item.label}
            </Link>
          ))}
          <Link className="nav-search" href="/search" aria-label="Search">
            <SearchIcon aria-hidden="true" />
          </Link>
        </nav>
        <MobileNav items={items} key={pathname} />
      </div>
    </header>
  )
}
