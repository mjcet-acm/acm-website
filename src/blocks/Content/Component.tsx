import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

import type { ContentBlock as ContentBlockProps } from '@/payload-types'

import { CMSLink } from '../../components/Link'
import { Panels } from './Panels'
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

  // Galley's statement: bold words show in ACM blue, links become pill buttons.
  if (appearance === 'intro') {
    return (
      <section className="g-section">
        <div className="g-container">
          {columns?.map(({ enableLink, link, richText }, index) => (
            <div className="g-statement g-statement--large g-statement--left" key={index}>
              {richText && (
                <RichText
                  className={styles.statement}
                  data={richText}
                  enableGutter={false}
                  enableProse={false}
                />
              )}
              {enableLink && link && (
                <div className="g-statement__foot">
                  <CMSLink {...link} appearance="inline" className="button" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (appearance === 'cards') {
    return <Panels heading={heading} description={description} columns={columns} />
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
