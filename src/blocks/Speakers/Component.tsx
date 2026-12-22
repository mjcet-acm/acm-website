import React from 'react'

import type { SpeakersBlock as SpeakersBlockProps } from '@/payload-types'

// Stub: plain list inside the dark band.
export const SpeakersBlock: React.FC<SpeakersBlockProps> = ({ heading, speakers }) => {
  if (!speakers?.length) return null

  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide dark-band-block">
        <h2>{heading}</h2>
        <ul className="speaker-grid">
          {speakers.map((speaker, i) => (
            <li className="speaker-card" key={speaker.id ?? i}>
              <strong>{speaker.name}</strong>
              <span>{[speaker.organisation, speaker.event, speaker.year].filter(Boolean).join(' · ')}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
