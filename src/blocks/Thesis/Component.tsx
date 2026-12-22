import React from 'react'

import type { ThesisBlock as ThesisBlockProps } from '@/payload-types'

// Stub: renders the sentence as plain text. The disc stacks are drawn by the finished component.
export const ThesisBlock: React.FC<ThesisBlockProps> = ({ segments }) => {
  if (!segments?.length) return null

  return (
    <section className="section thesis-section" id="discover">
      <p className="container-wide thesis">
        {segments.map((segment, i) => (
          <React.Fragment key={segment.id ?? i}>
            {segment.text} {segment.highlight}{' '}
          </React.Fragment>
        ))}
      </p>
    </section>
  )
}
