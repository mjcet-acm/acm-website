import React from 'react'

import type { QuotesBlock as QuotesBlockProps } from '@/payload-types'


// Very large quotes (Lucenta's testimonial), with an optional source link.
export const QuotesBlock: React.FC<QuotesBlockProps> = ({ heading, quotes }) => {
  if (!quotes?.length) return null

  return (
    <section className="l-section">
      <h2 className="sr-only">{heading}</h2>
      {quotes.map((item, i) => {
        const source = item.sourceLabel || (item.sourceUrl ? 'Source' : null)
        return (
          <figure
            className="l-shell grid gap-4 not-first-of-type:mt-[clamp(4rem,8vw,8rem)] lg:grid-cols-12 lg:gap-10"
            key={item.id ?? i}
          >
            <span className="l-quote-mark l-reveal lg:col-span-2" aria-hidden="true">
              “
            </span>
            <div className="lg:col-span-10">
              <blockquote className="l-quote l-reveal">
                <p>{item.quote}</p>
              </blockquote>
              <figcaption className="l-reveal mt-10 flex items-center gap-4">
                <span className="h-px w-12 bg-ink" />
                <span>
                  <cite className="block font-semibold not-italic">{item.name}</cite>
                  <span className="block text-mute">
                    {item.role}
                    {item.role && source && ' · '}
                    {source &&
                      (item.sourceUrl ? (
                        <a
                          className="l-link-under"
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {source}
                        </a>
                      ) : (
                        source
                      ))}
                  </span>
                </span>
              </figcaption>
            </div>
          </figure>
        )
      })}
    </section>
  )
}
