import React from 'react'

import type { HistoryBlock as HistoryBlockProps } from '@/payload-types'

import { pad } from '@/components/lucenta/ui'
import { Media } from '@/components/Media'

// Galley's "split editorial" (words beside a photograph), then its "chapters": each milestone's
// words hold their place while its photograph scrolls past.
export const HistoryBlock: React.FC<HistoryBlockProps> = ({
  media,
  label,
  heading,
  text,
  timeline,
}) => {
  if (!heading && !text && !media && !timeline?.length) return null

  return (
    <section className="g-section">
      <div className="g-container">
        <div className="g-split g-split--right">
          {media && typeof media === 'object' && (
            <div className="g-split__figure g-frame">
              <Media
                htmlElement={null}
                resource={media}
                size="(max-width: 900px) 100vw, 50vw"
                imgClassName="g-media g-media--capped"
              />
            </div>
          )}
          <div className="g-split__copy">
            <header className="g-section-header">
              {label && <p className="g-eyebrow">{label}</p>}
              <h2 className="g-section-heading">{heading}</h2>
              {text && <p className="g-section-intro whitespace-pre-line">{text}</p>}
            </header>
          </div>
        </div>
        {timeline && timeline.length > 0 && (
          <ol className="g-chapters">
            {timeline.map((entry, i) => {
              const image = typeof entry.image === 'object' ? entry.image : null
              return (
                <li className="g-chapter" key={entry.id ?? i}>
                  <div className="g-chapter__copy">
                    <span className="g-chapter__number" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    {entry.date && <p className="g-label">{entry.date}</p>}
                    <h3 className="g-chapter__heading">{entry.title}</h3>
                    {entry.text && (
                      <p className="g-chapter__text whitespace-pre-line">{entry.text}</p>
                    )}
                  </div>
                  {image?.url && (
                    <div className="g-chapter__figure g-frame">
                      <Media
                        htmlElement={null}
                        resource={image}
                        size="(max-width: 900px) 100vw, 58vw"
                        imgClassName="g-media"
                      />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </section>
  )
}
