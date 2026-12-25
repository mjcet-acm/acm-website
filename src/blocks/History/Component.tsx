import React from 'react'

import type { HistoryBlock as HistoryBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'

import { ImagePlaceholder } from '../ImagePlaceholder'
import styles from './styles.module.css'

// Wide photo, then label / heading / story in three columns, then optional numbered
// milestones whose words hold their place while their photo scrolls past.
export const HistoryBlock: React.FC<HistoryBlockProps> = ({
  media,
  label,
  heading,
  text,
  timeline,
}) => {
  if (!heading && !text && !media && !timeline?.length) return null

  return (
    <section className="section">
      <div className="container-wide">
        <div className="about-history-media">
          {media && typeof media === 'object' ? (
            <Media
              htmlElement={null}
              resource={media}
              fill
              size="(max-width: 1220px) 100vw, 1180px"
            />
          ) : (
            <ImagePlaceholder />
          )}
        </div>
        <div className="about-history-copy">
          {/* Kept when empty: the grid places the story by these first/last children. */}
          <p>{label}</p>
          <h2>{heading}</h2>
          {text && <p className={styles.text}>{text}</p>}
        </div>
        {timeline && timeline.length > 0 && (
          <ol className={styles.timeline}>
            {timeline.map((entry, i) => {
              const image = typeof entry.image === 'object' ? entry.image : null
              return (
                <li key={entry.id ?? i}>
                  <div className={styles.copy}>
                    <span className={styles.number} aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {entry.date && <p className={styles.date}>{entry.date}</p>}
                    <h3>{entry.title}</h3>
                    {entry.text && <p className={styles.text}>{entry.text}</p>}
                  </div>
                  {image?.url && (
                    <div className={styles.image}>
                      <Media
                        htmlElement={null}
                        resource={image}
                        fill
                        size="(max-width: 760px) 100vw, 700px"
                      />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </section>
  )
}
