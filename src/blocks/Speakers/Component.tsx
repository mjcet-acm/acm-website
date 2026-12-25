import React from 'react'

import type { SpeakersBlock as SpeakersBlockProps } from '@/payload-types'

// Lucenta's awards table: name, organisation, event and year on one ruled row.
// shortcut: speaker photos are not shown; add a portrait column once the chapter has some.
export const SpeakersBlock: React.FC<SpeakersBlockProps> = ({ heading, speakers }) => {
  if (!speakers?.length) return null

  return (
    <section className="l-shell l-section">
      <h2 className="l-display l-display-lg l-reveal">{heading}</h2>
      <ul className="mt-12 border-t border-line">
        {speakers.map((speaker, i) => (
          <li className="l-award l-reveal" key={speaker.id ?? i}>
            <span className="l-award-name l-display text-[clamp(1.2rem,0.95rem+0.8vw,1.75rem)]">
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
