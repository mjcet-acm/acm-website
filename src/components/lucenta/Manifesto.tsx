import React, { type CSSProperties } from 'react'

import { LinkButton } from './ui'

const words =
  'We are the ACM student chapter of Muffakham Jah College. We promote interdisciplinary computing and professional development on campus, through workshops, contests, talks and projects students build together.'.split(
    ' ',
  )

// Lucenta's paragraph that lights up word by word.
export function Manifesto() {
  return (
    <section className="l-section" aria-label="About the chapter">
      <div className="l-shell">
        <p
          className="l-display l-manifesto max-w-[30ch]"
          data-words
          style={{ '--n': words.length } as CSSProperties}
        >
          {words.map((word, i) => (
            <span style={{ '--w': i } as CSSProperties} key={i}>{`${word} `}</span>
          ))}
        </p>
        <LinkButton href="/about" label="About the chapter" className="l-reveal mt-12" />
      </div>
    </section>
  )
}
