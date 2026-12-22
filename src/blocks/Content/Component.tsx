import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

import type { ContentBlock as ContentBlockProps } from '@/payload-types'

import { CMSLink } from '../../components/Link'
import { Media } from '../../components/Media'
import { ImagePlaceholder } from '../ImagePlaceholder'
import styles from './styles.module.css'

const colsSpanClasses = {
  full: '12',
  half: '6',
  oneThird: '4',
  twoThirds: '8',
}

export const ContentBlock: React.FC<ContentBlockProps> = (props) => {
  const { appearance, columns, description, heading } = props

  if (!columns?.length && !heading) return null

  // Large centred statement: bold words show in ACM blue, links become pill buttons.
  if (appearance === 'intro') {
    return (
      <div className={cn('container-wide simple-intro', styles.intro)}>
        {columns?.map(({ enableLink, link, richText }, index) => (
          <React.Fragment key={index}>
            {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
            {enableLink && link && (
              <div className="center-action">
                <CMSLink {...link} appearance="inline" className="button" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    )
  }

  // "What we do": heading row, then photo cards with a rule above each.
  if (appearance === 'cards') {
    return (
      <section className={cn('section', styles.cards)}>
        <div className="container-wide">
          {(heading || description) && (
            <div className="about-card-header">
              {heading && <h2>{heading}</h2>}
              {description && <p>{description}</p>}
            </div>
          )}
          {columns && columns.length > 0 && (
            <div className="about-card-grid">
              {columns.map(({ enableLink, link, media, richText }, index) => (
                <article className="about-card" key={index}>
                  <div className="about-card-media">
                    {media && typeof media === 'object' ? (
                      <Media
                        htmlElement={null}
                        resource={media}
                        fill
                        pictureClassName="absolute inset-0"
                        size="(max-width: 760px) 100vw, (max-width: 980px) 50vw, 380px"
                      />
                    ) : (
                      <ImagePlaceholder />
                    )}
                  </div>
                  <div className="about-card-body">
                    {richText && (
                      <RichText data={richText} enableGutter={false} enableProse={false} />
                    )}
                    {enableLink && link && (
                      <p>
                        <CMSLink {...link} appearance="inline" className="text-link" />
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    )
  }

  return (
    <div className="container-wide">
      <div className="grid grid-cols-4 lg:grid-cols-12 gap-y-8 gap-x-16">
        {columns?.map((col, index) => {
          const { enableLink, link, richText, size } = col

          return (
            <div
              className={cn(`col-span-4 lg:col-span-${colsSpanClasses[size!]}`, {
                'md:col-span-2': size !== 'full',
              })}
              key={index}
            >
              {richText && <RichText data={richText} enableGutter={false} />}

              {enableLink && <CMSLink {...link} className="rounded-full font-bold" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
