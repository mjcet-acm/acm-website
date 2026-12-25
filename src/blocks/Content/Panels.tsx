import React from 'react'

import type { ContentBlock } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

import styles from './panels.module.css'

// Full-screen photo panels that pin and slide over each other, title at the foot and a count on top.
export const Panels: React.FC<Pick<ContentBlock, 'heading' | 'description' | 'columns'>> = ({
  heading,
  description,
  columns,
}) => (
  <section className={styles.panels}>
    <div className="l-shell pb-[clamp(2.5rem,5vw,4.5rem)]">
      {heading && <h2 className="l-display l-display-lg">{heading}</h2>}
      {description && <p className="l-lead mt-6">{description}</p>}
    </div>
    <div>
      {columns?.map(({ enableLink, link, media, richText }, i) => (
        <article className={styles.panel} data-header-tone="overlay" key={i}>
          {media && typeof media === 'object' && (
            <Media resource={media} htmlElement={null} fill size="100vw" />
          )}
          <span className={styles.count} aria-hidden="true">
            {i + 1} / {columns.length}
          </span>
          <div className={styles.copy}>
            {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
            {enableLink && link && (
              <CMSLink {...link} appearance="inline" className="l-link-under" />
            )}
          </div>
        </article>
      ))}
    </div>
  </section>
)
