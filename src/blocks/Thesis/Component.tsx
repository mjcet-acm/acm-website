import Link from 'next/link'
import React from 'react'

import type { ThesisBlock as ThesisBlockProps } from '@/payload-types'

import { resolveHref } from '@/components/Link'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import { ThesisStack, type Disc } from './ThesisStack'

// Punctuation that opens the next part stays on the line with the logo stack before it.
const leadingPunctuation = /^[,.;:!?)]+/

type Segment = NonNullable<ThesisBlockProps['segments']>[number]
const hasChip = (segment?: Segment) => Boolean(segment?.highlight || segment?.discs?.length)

// One large sentence; each part may end with highlighted words and a rotating logo stack.
export const ThesisBlock: React.FC<ThesisBlockProps> = ({ segments }) => {
  if (!segments?.length) return null

  return (
    <section className="section thesis-section">
      <p className="container-wide thesis">
        {segments.map((segment, i) => {
          const text = hasChip(segments[i - 1])
            ? segment.text.replace(leadingPunctuation, '').trimStart()
            : segment.text
          const trailing = segments[i + 1]?.text.match(leadingPunctuation)?.[0] ?? ''
          const href = segment.enableLink && segment.link ? resolveHref(segment.link) : null
          const discs: Disc[] = (segment.discs ?? []).map(({ name, logo }) => ({
            name,
            src:
              logo && typeof logo === 'object'
                ? getMediaUrl(logo.url, logo.updatedAt) || null
                : null,
          }))
          const newTab = segment.link?.newTab
            ? { rel: 'noopener noreferrer', target: '_blank' }
            : {}

          return (
            <React.Fragment key={segment.id ?? i}>
              {text}{' '}
              {hasChip(segment) && (
                <>
                  <span className="thesis-nowrap">
                    {segment.highlight &&
                      (href ? (
                        <Link className="thesis-link" href={href} {...newTab}>
                          {segment.highlight}
                        </Link>
                      ) : (
                        segment.highlight
                      ))}
                    {discs.length > 0 && (
                      <ThesisStack
                        items={discs}
                        label={segment.discsLabel || segment.highlight || 'Logos'}
                        href={href}
                      />
                    )}
                    {trailing}
                  </span>{' '}
                </>
              )}
            </React.Fragment>
          )
        })}
      </p>
    </section>
  )
}
