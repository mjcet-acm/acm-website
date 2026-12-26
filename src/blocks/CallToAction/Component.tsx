import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import { LinkButton } from '@/components/lucenta/ui'
import RichText from '@/components/RichText'
import { resolveHref } from '@/components/Link'

// The bright closing band: heading, one line of text and up to two pill buttons.
export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  const buttons = (links ?? []).flatMap(({ link }, i) => {
    const href = resolveHref(link)
    return href ? [{ ...link, href, key: i }] : []
  })
  if (!richText && !buttons.length) return null

  return (
    <section className="l-careers" data-header-tone="light">
      <div className="l-shell grid items-end gap-10 py-[clamp(4rem,8vw,8rem)] lg:grid-cols-12">
        {richText && (
          <RichText
            className="l-careers-copy lg:col-span-8"
            data={richText}
            enableGutter={false}
            enableProse={false}
          />
        )}
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          {buttons.map(({ key, href, label, newTab }) => (
            <LinkButton href={href} label={label ?? ''} newTab={newTab} key={key} />
          ))}
        </div>
      </div>
    </section>
  )
}
