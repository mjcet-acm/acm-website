import React from 'react'

import type { SpeakersBlock as SpeakersBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'

import { initials } from '../initials'

// Lucenta's awards table: portrait or initials, name, organisation, event and year on one ruled row.
export const SpeakersBlock: React.FC<SpeakersBlockProps> = ({ heading, speakers }) => {
  if (!speakers?.length) return null

  return (
    <section className="l-shell l-section">
      <h2 className="l-display l-display-lg l-reveal">{heading}</h2>
      <ul className="mt-12 border-t border-line">
        {speakers.map((speaker, i) => (
          <li className="l-award l-reveal" key={speaker.id ?? i}>
            <span className="l-award-name l-display flex items-center gap-4 text-[clamp(1.2rem,0.95rem+0.8vw,1.75rem)]">
              <span
                className="relative grid size-14 flex-none place-items-center overflow-hidden rounded-full bg-paper-2 text-base tracking-normal"
                aria-hidden="true"
              >
                {speaker.photo && typeof speaker.photo === 'object' ? (
                  <Media
                    resource={speaker.photo}
                    htmlElement={null}
                    alt=""
                    fill
                    size="56px"
                    imgClassName="object-cover"
                  />
                ) : (
                  initials(speaker.name)
                )}
              </span>
              {speaker.name}
            </span>
            <span className="l-award-body text-ink-2">{speaker.organisation}</span>
            <span className="l-award-project font-medium">{speaker.event}</span>
            <span className="l-award-year l-meta text-right">{speaker.year}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
