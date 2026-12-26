import React from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'

export const fallbackHeroImage = '/hero/banner.webp'

// Lucenta's page head: a very large title, a lead line, then the page's photo drifting in a frame.
// Pass `title`/`description`, or rich text as children.
export function PageHero({
  title,
  description,
  media,
  children,
}: {
  title?: string | null
  description?: string | null
  media?: MediaType | number | null
  children?: React.ReactNode
}) {
  return (
    <>
      <section className="l-shell l-page-head">
        {title && (
          <h1>
            <span className="l-mask-line">
              <span>{title}</span>
            </span>
          </h1>
        )}
        {description && <p>{description}</p>}
        {children}
      </section>
      {media && typeof media === 'object' && (
        <div className="mt-[clamp(3rem,7vw,6rem)] px-(--gutter)">
          <div className="l-media l-parallax l-studio-hero">
            <Media fill priority resource={media} htmlElement={null} size="100vw" />
          </div>
        </div>
      )}
    </>
  )
}
