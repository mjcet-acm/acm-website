import React from 'react'

import type { InitiativesBlock as InitiativesBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

import { ImagePlaceholder } from '../ImagePlaceholder'
import styles from './styles.module.css'

// Directory rows: logo on the left, name and description on the right, the whole row a link.
// A block with a heading (e.g. "Past projects") continues the list above it.
export const InitiativesBlock: React.FC<InitiativesBlockProps> = ({ heading, initiatives }) => {
  if (!initiatives?.length) return null
  const Title = heading ? 'h3' : 'h2'

  return (
    <section className={cn('section affiliate-section', styles.section, heading && styles.headed)}>
      <div className="container-wide affiliate-directory">
        {heading && <h2 className="affiliate-archive-heading">{heading}</h2>}
        {initiatives.map((item, i) => {
          const logo = typeof item.logo === 'object' ? item.logo : null
          const content = (
            <>
              <div className="affiliate-row-logo">
                {logo?.url ? (
                  <Media
                    htmlElement={null}
                    resource={logo}
                    alt={`${item.name} logo`}
                    fill
                    pictureClassName="absolute inset-0"
                    size="(max-width: 760px) 180px, 220px"
                    imgClassName="object-contain"
                  />
                ) : (
                  <ImagePlaceholder className={styles.placeholder} label="Your logo" />
                )}
              </div>
              <div className="affiliate-row-copy">
                <Title>{item.name}</Title>
                {item.description && <p>{item.description}</p>}
              </div>
            </>
          )
          return item.url ? (
            <a
              className="affiliate-row"
              href={item.url}
              target="_blank"
              rel="noreferrer"
              key={item.id ?? i}
            >
              {content}
            </a>
          ) : (
            <div className="affiliate-row" key={item.id ?? i}>
              {content}
            </div>
          )
        })}
      </div>
    </section>
  )
}
