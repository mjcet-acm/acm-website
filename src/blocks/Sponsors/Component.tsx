import React from 'react'
import type { CSSProperties } from 'react'

import type { SponsorsBlock as SponsorsBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

import { ImagePlaceholder } from '../ImagePlaceholder'
import { brandColor, logoHeight } from './logoHeight'
import styles from './styles.module.css'

type Sponsor = NonNullable<SponsorsBlockProps['sponsors']>[number]

// One-colour logo used as an alpha mask: grey at rest, the brand colour on hover or focus.
function SponsorMark({ sponsor }: { sponsor: Sponsor }) {
  const logo = typeof sponsor.logo === 'object' ? sponsor.logo : null
  if (!logo?.url) {
    return (
      <span className={styles.logoPlaceholder}>
        <ImagePlaceholder label={sponsor.name} />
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
  const showLink = Boolean(enableLink && link?.label)

  return (
    <section className="section">
      <div className="container-wide centered-copy">
        <h2>{heading}</h2>
      </div>
      <ul className="container-wide sponsor-grid">
        {sponsors.map((sponsor, i) => (
          <li key={sponsor.id ?? i}>
            {sponsor.url ? (
              <a
                className="sponsor-card"
                href={sponsor.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Visit ${sponsor.name}`}
              >
                <SponsorMark sponsor={sponsor} />
              </a>
            ) : (
              <span className="sponsor-card" role="img" aria-label={sponsor.name}>
                <SponsorMark sponsor={sponsor} />
              </span>
            )}
          </li>
        ))}
      </ul>
      {(note || showLink) && (
        <p className="container-wide sponsor-note">
          {note}
          {note && showLink && ' '}
          {showLink && <CMSLink {...link} className="inline-link" />}
        </p>
      )}
    </section>
  )
}
