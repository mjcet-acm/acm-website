import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { SocialIcon } from '@/components/SocialIcon'
import { toNavItems } from '@/Header/navItems'

import { footerFallback } from './fallback'
import { FooterCta } from './FooterCta'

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
    <footer className="site-footer" data-header-tone="dark">
      <FooterCta />
      <div className="container-wide footer-main">
        <Link className="footer-wordmark" href="/" aria-label="MJCET ACM Student Chapter home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-white.png" alt="" width={233} height={120} loading="lazy" />
        </Link>

        <div className="footer-navigation">
          <nav className="footer-nav" aria-label="Footer navigation">
            {navItems.map((item) => (
              <Link
                href={item.href}
                key={item.href}
                {...(item.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {socialLinks && socialLinks.length > 0 && (
            <nav className="footer-socials" aria-label="Chapter social links">
              {socialLinks.map((social) => (
                <a
                  className="footer-social-link"
                  href={social.url}
                  key={social.url}
                  title={social.label}
                  aria-label={social.label}
                  {...(social.url.startsWith('mailto:')
                    ? {}
                    : { rel: 'noopener noreferrer', target: '_blank' })}
                >
                  <SocialIcon name={social.platform} />
                </a>
              ))}
            </nav>
          )}
        </div>
      </div>

      <div className="container-wide footer-details">
        {address && <address>{address}</address>}
        <p>
          An officially recognised student chapter of the{' '}
          <a href="https://www.acm.org" target="_blank" rel="noopener noreferrer">
            Association for Computing Machinery
          </a>
          .
        </p>
      </div>

      <div className="container-wide footer-bottom">
        <p>© {new Date().getFullYear()} MJCET ACM Student Chapter</p>
        {email ? <a href={`mailto:${email}`}>{email}</a> : <span />}
        <div className="footer-end">
          <ThemeSelector />
          <a href="#main-content">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
      <p className="footer-giant" aria-hidden="true">
        MJCET ACM
      </p>
    </footer>
  )
}
