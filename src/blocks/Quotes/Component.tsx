import React from 'react'

import type { QuotesBlock as QuotesBlockProps } from '@/payload-types'

// Stub: plain quotes inside the dark band.
export const QuotesBlock: React.FC<QuotesBlockProps> = ({ heading, quotes }) => {
  if (!quotes?.length) return null

  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide dark-band-block">
        <h2>{heading}</h2>
        <div className="quote-grid">
          {quotes.map((item, i) => (
            <figure className="quote-card" key={item.id ?? i}>
              <blockquote>
                <p>{item.quote}</p>
              </blockquote>
              <figcaption>
                <cite>{item.name}</cite>
                {item.role && <span> · {item.role}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
