import React from 'react'

import type { InitiativesBlock as InitiativesBlockProps } from '@/payload-types'

// Stub: names and descriptions. The finished component adds logos and links.
export const InitiativesBlock: React.FC<InitiativesBlockProps> = ({ heading, initiatives }) => {
  if (!initiatives?.length) return null

  return (
    <section className="section">
      <div className="container-wide affiliate-directory">
        {heading && <h2 className="affiliate-archive-heading">{heading}</h2>}
        {initiatives.map((item, i) => (
          <article className="affiliate-row" key={item.id ?? i}>
            <div className="affiliate-row-copy">
              <h3>{item.name}</h3>
              {item.description && <p>{item.description}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
