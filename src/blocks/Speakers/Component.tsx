import React from 'react'

import type { SpeakersBlock as SpeakersBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

import { initials } from '../initials'
import styles from './styles.module.css'

// Past speakers in the dark band: portrait or initials, name, then organisation · event · year.
export const SpeakersBlock: React.FC<SpeakersBlockProps> = ({ heading, speakers }) => {
  if (!speakers?.length) return null

  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide dark-band-block">
        <h2>{heading}</h2>
        <ul className={cn('speaker-grid', speakers.length > 5 && styles.many)}>
          {speakers.map((speaker, i) => {
            const photo = typeof speaker.photo === 'object' ? speaker.photo : null
            const detail = [speaker.organisation, speaker.event, speaker.year]
              .filter(Boolean)
              .join(' · ')
            return (
              <li className="speaker-card" key={speaker.id ?? i}>
                <span className={cn('quote-avatar', styles.avatar)} aria-hidden="true">
                  {photo?.url ? (
                    <Media
                      htmlElement={null}
                      resource={photo}
                      alt=""
                      fill
                      pictureClassName="absolute inset-0"
                      size="56px"
                      imgClassName="object-cover"
                    />
                  ) : (
                    initials(speaker.name)
                  )}
                </span>
                <strong>{speaker.name}</strong>
                {detail && <span>{detail}</span>}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
