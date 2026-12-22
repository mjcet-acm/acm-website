import React from 'react'
import Link from 'next/link'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { resolveHref } from '@/components/Link'

// The dark closing band: heading, one line of text and up to two pill buttons.
export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide join-block">
        {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
        {links && links.length > 0 && (
          <div className="join-actions">
            {links.map(({ link }, i) => {
              const href = resolveHref(link)
              if (!href) return null
              return (
                <Link
                  className={`button ${link.appearance === 'outline' ? 'button-outline-light' : 'button-light'}`}
                  href={href}
                  key={i}
                  {...(link.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
