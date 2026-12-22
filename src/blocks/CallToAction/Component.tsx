import React from 'react'
import Link from 'next/link'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { resolveHref } from '@/components/Link'

import styles from './styles.module.css'

// The dark closing band: heading, one line of text and up to two pill buttons.
export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  const buttons = (links ?? []).flatMap(({ link }, i) => {
    const href = resolveHref(link)
    return href ? [{ ...link, href, key: i }] : []
  })
  if (!richText && !buttons.length) return null

  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide join-block">
        {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
        {buttons.length > 0 && (
          <div className="join-actions">
            {buttons.map((link) => (
              <Link
                className={`button ${link.appearance === 'outline' ? 'button-outline-light' : `button-light ${styles.light}`}`}
                href={link.href}
                key={link.key}
                {...(link.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
              >
                {link.label}
                {link.newTab && (
                  <svg
                    className="external-arrow"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 12 12 4M5.5 4H12v6.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
