import React from 'react'

import type { SpeakersBlock as SpeakersBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

import { initials } from '../initials'
import styles from './styles.module.css'

// Past speakers in the dark band, one row each: portrait or initials, name, organisation and event, year.
export const SpeakersBlock: React.FC<SpeakersBlockProps> = ({ heading, speakers }) => {
  if (!speakers?.length) return null

  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide dark-band-block">
        <h2>{heading}</h2>
        <ul className={styles.list}>
          {speakers.map((speaker, i) => {
            const photo = typeof speaker.photo === 'object' ? speaker.photo : null
            const detail = [speaker.organisation, speaker.event]
              .filter(Boolean)
              .join(' · ')
            return (
              <li key={speaker.id ?? i}>
                <span className={cn('quote-avatar', styles.avatar)} aria-hidden="true">
                  {photo?.url ? (
                    <Media
                      htmlElement={null}
                      resource={photo}
                      alt=""
                      fill
                      size="56px"
                      imgClassName="object-cover"
                    />
                  ) : (
                    initials(speaker.name)
                  )}
                </span>
                <strong>{speaker.name}</strong>
                {detail && <span className={styles.detail}>{detail}</span>}
                {speaker.year && <span className={styles.year}>{speaker.year}</span>}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
