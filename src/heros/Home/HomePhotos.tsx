import React from 'react'

import type { Media as MediaType, Page } from '@/payload-types'

import { Showcase } from '@/components/lucenta/Showcase'
import { LinkButton } from '@/components/lucenta/ui'
import { Media } from '@/components/Media'

import styles from './HomePhotos.module.css'

const words = ['Promoting computing', 'building community', 'learning by doing']

// The hero's wide photos in a frame that grows to full width, one giant line of text sliding past,
// then its tall photos scattered at different drift speeds.
export const HomePhotos: React.FC<{ photos: Page['hero']['letterPhotos'] }> = ({ photos }) => {
  const images = (photos ?? []).filter(
    (photo): photo is MediaType => typeof photo === 'object' && Boolean(photo?.url),
  )
  const wide = images.filter((photo) => (photo.width ?? 0) > (photo.height ?? 0)).slice(0, 2)
  const tall = images.filter((photo) => (photo.width ?? 0) <= (photo.height ?? 0)).slice(0, 6)

  return (
    <>
      <Showcase photos={wide} />
      <section className={styles.drift} aria-label="Life in the chapter">
        <p className={styles.ticker}>
          {words.map((word, i) => (
            <React.Fragment key={word}>
              <span>{word}</span>
              {tall[i] && (
                <span className={styles.disc} aria-hidden="true">
                  <Media resource={tall[i]} htmlElement={null} alt="" fill size="160px" />
                </span>
              )}
            </React.Fragment>
          ))}
        </p>
        {tall.length > 0 && (
          <ul className={styles.scatter}>
            {tall.map((photo) => (
              <li key={photo.id}>
                <Media
                  resource={photo}
                  htmlElement={null}
                  fill
                  size="(max-width: 760px) 46vw, 300px"
                />
              </li>
            ))}
          </ul>
        )}
        <div className="l-shell mt-[clamp(3rem,7vw,6rem)]">
          <LinkButton href="/gallery" label="See the gallery" ghost />
        </div>
      </section>
    </>
  )
}
