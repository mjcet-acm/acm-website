import React from 'react'

import type { EventStripBlock as EventStripBlockProps } from '@/payload-types'

// Stub: heading and intro only. The finished component lists events from the Events collection.
export const EventStripBlock: React.FC<EventStripBlockProps> = ({ heading, intro }) => (
  <section className="section">
    <div className="container-wide section-heading-row">
      <h2>{heading}</h2>
      {intro && <p>{intro}</p>}
    </div>
  </section>
)
