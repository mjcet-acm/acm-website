'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { SearchIcon } from 'lucide-react'

import { Roll } from '@/components/lucenta/ui'

import { Menu, type MenuContact } from './Menu'
import type { NavItem } from './navItems'

type HeaderTone = 'overlay' | 'dark' | 'light'

// Sections mark themselves with data-header-tone; the fixed header takes the
// tone of whichever section sits under its midline, and is light elsewhere.
export const HeaderClient: React.FC<{ items: NavItem[]; contact: MenuContact }> = ({
  items,
  contact,
}) => {
  const headerRef = useRef<HTMLElement>(null)
  const pathname = usePathname()
  // Only home opens on a photo, so the first paint matches it before scripts run.
  const [tone, setTone] = useState<HeaderTone>(pathname === '/' ? 'overlay' : 'light')
  const [hidden, setHidden] = useState(false)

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
    <header
      className="l-site-header"
      data-tone={tone}
      data-hidden={hidden || undefined}
      ref={headerRef}
    >
      <div className="l-shell flex h-(--header-h) items-center justify-between gap-6">
        <Link className="relative z-10" href="/" aria-label="MJCET ACM Student Chapter home">
          {/* eslint-disable @next/next/no-img-element */}
          <img className="l-logo-white" src="/logo-white.png" alt="" width={233} height={120} />
          <img className="l-logo-navy" src="/logo-navy.png" alt="" width={233} height={120} />
        </Link>
        <nav className="hidden lg:block" aria-label="Main">
          <ul className="flex items-center gap-9 text-[0.975rem] font-medium">
            {items
              .filter((item) => !item.highlight)
              .map((item) => (
                <li key={item.href}>
                  <Link
                    className="l-nav-link"
                    href={item.href}
                    aria-current={isCurrent(item.href) ? 'page' : undefined}
                    {...(item.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                  >
                    <Roll text={item.label} />
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link className="l-header-search" href="/search" aria-label="Search">
            <SearchIcon className="size-5" aria-hidden="true" />
          </Link>
          {items
            .filter((item) => item.highlight)
            .map((item) => (
              <Link className="l-header-cta hidden sm:inline-flex" href={item.href} key={item.href}>
                <Roll text={item.label} />
              </Link>
            ))}
          <Menu items={items} contact={contact} pathname={pathname} />
        </div>
      </div>
    </header>
  )
}
