import React from 'react'

import type { QuotesBlock as QuotesBlockProps } from '@/payload-types'

import { cn } from '@/utilities/ui'

import { initials } from '../initials'
import styles from './styles.module.css'

// Quote cards in the dark band, with an initials avatar and an optional source link.
export const QuotesBlock: React.FC<QuotesBlockProps> = ({ heading, quotes }) => {
  if (!quotes?.length) return null

  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide dark-band-block">
        <h2>{heading}</h2>
        <div className={cn('quote-grid', quotes.length === 1 && styles.single)}>
          {quotes.map((item, i) => {
            const source = item.sourceLabel || (item.sourceUrl ? 'Source' : null)
            return (
              <figure className="quote-card" key={item.id ?? i}>
                <blockquote>
                  <p>“{item.quote}”</p>
                </blockquote>
                <figcaption>
                  <span className={cn('quote-avatar', styles.avatar)} aria-hidden="true">
                    {initials(item.name)}
                  </span>
                  <span>
                    <cite>{item.name}</cite>
                    {(item.role || source) && (
                      <span>
                        {item.role}
                        {item.role && source && ' · '}
                        {source &&
                          (item.sourceUrl ? (
                            <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                              {source}
                            </a>
                          ) : (
                            source
                          ))}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
