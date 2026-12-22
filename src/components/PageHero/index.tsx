import React from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'

export const fallbackHeroImage = '/hero/banner.webp'

// Dark photo band at the top of inner pages. Pass `title`/`description`, or rich text as children.
export function PageHero({
  title,
  description,
  media,
  lazyFallback,
  children,
}: {
  title?: string | null
  description?: string | null
  media?: MediaType | number | null
  // The 404 tree ships inside every page's payload; a lazy image keeps React from preloading it everywhere.
  lazyFallback?: boolean
  children?: React.ReactNode
}) {
  return (
    <section
      data-header-tone="overlay"
      className={`page-hero${description ? ' page-hero-with-description' : ''}`}
    >
      {media && typeof media === 'object' ? (
        <Media fill priority resource={media} imgClassName="page-hero-image" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="page-hero-image"
          src={fallbackHeroImage}
          srcSet="/hero/banner-800.webp 800w, /hero/banner.webp 1600w"
          sizes="100vw"
          alt=""
          loading={lazyFallback ? 'lazy' : undefined}
        />
      )}
      <div className="page-hero-shade" />
      <div className="container-wide page-hero-copy">
        {title && <h1>{title}</h1>}
        {description && <p className="page-hero-description">{description}</p>}
        {children}
      </div>
    </section>
  )
}
