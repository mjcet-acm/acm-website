'use client'

import { X } from 'lucide-react'
import Link from 'next/link'
import React, { type CSSProperties, useRef } from 'react'

import { SocialIcon } from '@/components/SocialIcon'
import { pad } from '@/components/lucenta/ui'
import type { Footer } from '@/payload-types'

import type { NavItem } from './navItems'

export type MenuContact = Pick<Footer, 'email' | 'socialLinks'>

// Lucenta's full-screen menu. A native dialog gives it focus trapping and Escape.
export function Menu({
  items,
  contact,
  pathname,
}: {
  items: NavItem[]
  contact: MenuContact
  pathname: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  return (
    <>
      <button
        type="button"
        className="l-header-menu"
        aria-label="Menu"
        aria-haspopup="dialog"
        aria-controls="menu"
        onClick={() => dialog.current?.showModal()}
      >
        <span className="l-menu-lines" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
      <dialog id="menu" className="l-menu l-on-ink" aria-label="Menu" ref={dialog}>
        <div className="l-shell flex min-h-full flex-col">
          <div className="flex h-(--header-h) items-center justify-between">
            <Link href="/" onClick={close} aria-label="MJCET ACM Student Chapter home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-white.png" alt="" width={233} height={120} className="h-11 w-auto" />
            </Link>
            <button type="button" className="l-menu-close" aria-label="Close menu" onClick={close}>
              <X className="size-7" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Menu" className="flex-1 py-10">
            <ul>
              {[...items, { href: '/search', label: 'Search' }].map((item, i) => (
                <li className="l-menu-item" style={{ '--i': i } as CSSProperties} key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    className="l-display l-menu-link"
                    aria-current={pathname.startsWith(item.href) ? 'page' : undefined}
                  >
                    <span className="l-meta" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid gap-6 py-8 sm:grid-cols-2">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="l-display l-display-sm l-link-under justify-self-start"
              >
                {contact.email}
              </a>
            )}
            <ul className="flex flex-wrap gap-3 sm:justify-end">
              {contact.socialLinks?.map((social) => (
                <li key={social.url}>
                  <a
                    href={social.url}
                    className="l-social-icon l-menu-social [&_svg]:size-6"
                    aria-label={social.label}
                    rel="noopener noreferrer"
                    target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                  >
                    <SocialIcon name={social.platform} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </>
  )
}
