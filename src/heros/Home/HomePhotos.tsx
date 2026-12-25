import React from 'react'

import type { Media as MediaType, Page } from '@/payload-types'

import { Media } from '@/components/Media'

import { PauseOffscreen } from './PauseOffscreen'
import styles from './HomePhotos.module.css'

const words = ['Promoting computing', 'building community', 'learning by doing']

// The hero's own photos again: wide ones in a frame that grows to full width, tall ones scattered
// at different drift speeds, with one giant line of text sliding between them.
export const HomePhotos: React.FC<{ photos: Page['hero']['letterPhotos'] }> = ({ photos }) => {
  const images = (photos ?? []).filter(
    (photo): photo is MediaType => typeof photo === 'object' && Boolean(photo?.url),
  )
  const isWide = (photo: MediaType) => (photo.width ?? 0) > (photo.height ?? 0)
  const wide = images.filter(isWide).slice(0, 2)
  const tall = images.filter((photo) => !isWide(photo)).slice(0, 6)

  return (
    <>
      {wide.length > 0 && (
        <section className={styles.reel} data-header-tone="overlay" aria-label="Chapter photos">
          <PauseOffscreen />
          <div className={styles.frame}>
            {wide.map((photo) => (
              <Media key={photo.id} resource={photo} htmlElement={null} fill size="100vw" />
            ))}
          </div>
        </section>
      )}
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
                <Media resource={photo} htmlElement={null} fill size="(max-width: 760px) 46vw, 300px" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
