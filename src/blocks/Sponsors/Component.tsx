import React from 'react'

import type { SponsorsBlock as SponsorsBlockProps } from '@/payload-types'

// Stub: sponsor names as text. The finished component shows logos.
export const SponsorsBlock: React.FC<SponsorsBlockProps> = ({ heading, sponsors, note }) => {
  if (!sponsors?.length) return null

  return (
    <section className="section">
      <div className="container-wide centered-copy">
        <h2>{heading}</h2>
        <ul>
          {sponsors.map((sponsor, i) => (
            <li key={sponsor.id ?? i}>{sponsor.name}</li>
          ))}
        </ul>
        {note && <p>{note}</p>}
      </div>
    </section>
  )
}
