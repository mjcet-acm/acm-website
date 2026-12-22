import React from 'react'

import type { HistoryBlock as HistoryBlockProps } from '@/payload-types'

// Stub: text only. The finished component adds the wide photo.
export const HistoryBlock: React.FC<HistoryBlockProps> = ({ label, heading, text, timeline }) => (
  <section className="section">
    <div className="container-wide about-history-copy">
      <p>{label}</p>
      <h2>{heading}</h2>
      <p>{text}</p>
    </div>
    {timeline && timeline.length > 0 && (
      <ol className="container-wide">
        {timeline.map((entry, i) => (
          <li key={entry.id ?? i}>
            {entry.date} {entry.title} {entry.text}
          </li>
        ))}
      </ol>
    )}
  </section>
)
