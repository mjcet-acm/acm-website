import React from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'

// Lucenta's full-bleed reel: grows from an inset card as it scrolls in, cycling through photos.
export function Showcase({ photos }: { photos: MediaType[] }) {
  if (!photos.length) return null
  return (
    <div className="l-showcase" data-expand>
      <div className="l-showcase-media" data-reel="2200" data-header-tone="overlay">
        {photos.map((photo, i) => (
          <span
            className="l-showcase-frame"
            data-frame
            data-active={i === 0 ? '' : undefined}
            key={photo.id}
          >
            <Media
              resource={photo}
              htmlElement={null}
              fill
              size="100vw"
              imgClassName="object-cover"
            />
          </span>
        ))}
        <span className="l-showcase-bar">
          <span className="l-meta text-white/80">Life in the chapter</span>
          <span className="l-showcase-labels l-display l-display-sm" aria-hidden="true">
            {photos.map((photo, i) => (
              <span data-frame-label data-active={i === 0 ? '' : undefined} key={photo.id}>
                {photo.alt}
              </span>
            ))}
          </span>
        </span>
      </div>
    </div>
  )
}
