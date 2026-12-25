import React from 'react'
import type { CSSProperties } from 'react'

import type { SponsorsBlock as SponsorsBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

import { brandColor, logoHeight } from './logoHeight'
import styles from './styles.module.css'

type Sponsor = NonNullable<SponsorsBlockProps['sponsors']>[number]

// One-colour logo used as an alpha mask: grey at rest, the brand colour on hover or focus.
function SponsorMark({ sponsor }: { sponsor: Sponsor }) {
  const logo = typeof sponsor.logo === 'object' ? sponsor.logo : null
  if (!logo?.url) {
    return (
      <span className="l-display l-display-md whitespace-nowrap" aria-hidden="true">
        {sponsor.name}
      </span>
    )
  }
  const src = logo.sizes?.medium?.url ?? logo.url
  return (
    <span
      className={cn('sponsor-mark', styles.mark)}
      aria-hidden="true"
      style={
        {
          '--logo-mask': `url("${getMediaUrl(src, logo.updatedAt)}")`,
          '--logo-color': brandColor(sponsor.color),
          '--logo-height': `${logoHeight(logo.width, logo.height)}px`,
          aspectRatio: logo.width && logo.height ? `${logo.width} / ${logo.height}` : '3 / 1',
        } as CSSProperties
      }
    />
  )
}

export const SponsorsBlock: React.FC<SponsorsBlockProps> = ({
  heading,
  sponsors,
  note,
  enableLink,
  link,
}) => {
  if (!sponsors?.length) return null
  // The track moves by half its width, so it holds an even number of identical lists.
  const copies = Math.ceil(8 / sponsors.length) * 2
  const showLink = Boolean(enableLink && link?.label)

  return (
    <section className="l-section">
      <div className="l-shell">
        <h2 className="l-display l-display-md l-reveal">{heading}</h2>
      </div>
      <div className="l-marquee mt-10" data-marquee>
        <ul className="l-marquee-track" data-marquee-track>
          {Array.from({ length: copies }, (_, copy) =>
            sponsors.map((sponsor, i) => (
              <li
                className="l-marquee-item"
                aria-hidden={copy > 0 || undefined}
                key={`${copy}-${sponsor.id ?? i}`}
              >
                {sponsor.url ? (
                  <a
                    href={sponsor.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit ${sponsor.name}`}
                    tabIndex={copy > 0 ? -1 : undefined}
                  >
                    <SponsorMark sponsor={sponsor} />
                  </a>
                ) : (
                  <span role="img" aria-label={sponsor.name}>
                    <SponsorMark sponsor={sponsor} />
                  </span>
                )}
              </li>
            )),
          )}
        </ul>
      </div>
      {(note || showLink) && (
        <p className="l-shell mt-6 text-mute">
          {note}
          {note && showLink && ' '}
          {showLink && <CMSLink {...link} className="l-link-under font-semibold text-ink" />}
        </p>
      )}
    </section>
  )
}
