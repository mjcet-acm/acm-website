import React from 'react'

import type { QuotesBlock as QuotesBlockProps } from '@/payload-types'

import styles from './styles.module.css'

// Very large quotes in the dark band, with an optional source link.
export const QuotesBlock: React.FC<QuotesBlockProps> = ({ heading, quotes }) => {
  if (!quotes?.length) return null

  return (
    <section className="dark-band" data-header-tone="dark">
      <div className="container-wide dark-band-block">
        <h2 className="sr-only">{heading}</h2>
        {quotes.map((item, i) => {
          const source = item.sourceLabel || (item.sourceUrl ? 'Source' : null)
          return (
            <figure className={styles.quote} key={item.id ?? i}>
              <span className={styles.mark} aria-hidden="true">
                “
              </span>
              <div>
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption>
                  <span>
                    <cite>{item.name}</cite>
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
                </figcaption>
              </div>
            </figure>
          )
        })}
      </div>
    </section>
  )
}
