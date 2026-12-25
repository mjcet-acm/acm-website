import { getCachedGlobal } from '@/utilities/getGlobals'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { Roll } from '@/components/lucenta/ui'
import { SocialIcon } from '@/components/SocialIcon'
import { toNavItems } from '@/Header/navItems'

import { footerFallback } from './fallback'

export async function Footer() {
  const [footerData, headerData] = await Promise.all([
    getCachedGlobal('footer', 1)(),
    getCachedGlobal('header', 1)(),
  ])
  const navItems = toNavItems(
    footerData?.navItems?.length ? footerData.navItems : headerData?.navItems,
  )
  // Each contact field falls back to the original footer until officers fill it in.
  const address = footerData?.address || footerFallback.address
  const email = footerData?.email || footerFallback.email
  const socialLinks = footerData?.socialLinks?.length
    ? footerData.socialLinks
    : footerFallback.socialLinks

  return (
    <footer className="l-site-footer l-on-ink" data-header-tone="dark">
      <div className="l-shell pt-[clamp(5rem,3rem+6vw,9rem)]">
        <Link href="/contact" className="l-footer-cta group flex items-center gap-[0.15em]">
          <span className="l-display l-display-xl">Let’s talk</span>
          <span className="l-footer-arrow" aria-hidden="true">
            <ArrowUpRight className="size-[0.5em]" strokeWidth={1.5} />
          </span>
        </Link>

        <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {email && (
              <a href={`mailto:${email}`} className="l-display l-display-sm l-link-under">
                {email}
              </a>
            )}
            <p className="mt-5 max-w-sm text-mute">
              An officially recognised student chapter of the{' '}
              <a
                className="l-link-under"
                href="https://www.acm.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                Association for Computing Machinery
              </a>
              .
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {socialLinks?.map((social) => (
                <li key={social.url}>
                  <a
                    href={social.url}
                    className="l-social-icon [&_svg]:size-5"
                    aria-label={social.label}
                    {...(social.url.startsWith('mailto:')
                      ? {}
                      : { rel: 'noopener noreferrer', target: '_blank' })}
                  >
                    <SocialIcon name={social.platform} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer navigation" className="lg:col-span-3">
            <p className="l-meta">Chapter</p>
            <ul className="mt-4 grid gap-2">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="l-footer-link"
                    {...(item.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                  >
                    <Roll text={item.label} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {address && (
            <div className="lg:col-span-4">
              <p className="l-meta">Hyderabad</p>
              <address className="mt-4 max-w-xs text-ink-2 not-italic">{address}</address>
            </div>
          )}
        </div>
      </div>

      <div className="l-shell mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-6 text-sm text-mute">
        <p>© {new Date().getFullYear()} MJCET ACM Student Chapter.</p>
        <div className="flex items-center gap-6">
          <ThemeSelector />
          <a href="#main-content" className="inline-flex items-center gap-1.5 text-ink">
            <Roll text="Back to top" />
            <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
      <p className="footer-giant" aria-hidden="true">
        MJCET ACM
      </p>
    </footer>
  )
}
