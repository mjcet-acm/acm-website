import Link from 'next/link'
import React, { type CSSProperties, ViewTransition } from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

// Posters carry text, so they show whole on a blurred copy of themselves.
export function Poster({ poster, size }: { poster: MediaType; size: string }) {
  return (
    <>
      <Media resource={poster} htmlElement={null} alt="" fill size="64px" />
      <Media
        resource={poster}
        htmlElement={null}
        alt=""
        fill
        size={size}
        imgClassName="l-zoom-img"
      />
    </>
  )
}

// Lucenta's project card: picture, title with a dot that opens on hover, summary and details.
export function WorkCard({
  href,
  title,
  summary,
  meta,
  image,
  color = 'var(--primary)',
  transitionName,
  className,
}: {
  href: string
  title: string
  summary?: string | null
  meta?: string
  image?: MediaType | null
  color?: string
  // Cards and pages with the same name animate the picture between them.
  transitionName?: string
  className?: string
}) {
  const picture = image && (
    <div className="l-media l-card-media l-poster-whole">
      <Poster poster={image} size="(max-width: 760px) 95vw, 60vw" />
    </div>
  )

  return (
    <article
      className={cn('l-work-card group', className)}
      style={{ '--tint': color } as CSSProperties}
    >
      <Link href={href} className="block">
        {picture && transitionName ? (
          <ViewTransition name={transitionName} share="poster" default="none">
            {picture}
          </ViewTransition>
        ) : (
          picture
        )}
        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div>
            <h3 className="l-display l-display-md l-card-title">
              <span className="l-card-dot" aria-hidden="true" />
              {title}
            </h3>
            {summary && <p className="l-subhead mt-1.5 text-lg text-ink-2">{summary}</p>}
          </div>
          {meta && <p className="l-meta pt-1">{meta}</p>}
        </div>
      </Link>
    </article>
  )
}
