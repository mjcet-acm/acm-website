import Link from 'next/link'
import React from 'react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

// Shares the event card's look.
import styles from '@/components/EventCard/index.module.css'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'meta' | 'title'>

// A post in a grid: image, categories, title and description. The whole card is the link.
export const Card: React.FC<{
  className?: string
  doc?: CardPostData
  relationTo?: 'posts'
  showCategories?: boolean
  title?: string
}> = ({ className, doc, relationTo = 'posts', showCategories, title: titleFromProps }) => {
  const { slug, categories, meta, title } = doc || {}
  const { description, image: metaImage } = meta || {}

  const categoryTitles = showCategories
    ? (categories ?? []).flatMap((category) =>
        typeof category === 'object' && category?.title ? [category.title] : [],
      )
    : []
  const titleToUse = titleFromProps || title

  return (
    <article className={cn('about-card', styles.card, className)}>
      {metaImage && typeof metaImage === 'object' && (
        <div className={cn('about-card-media', styles.media)}>
          <Media
            resource={metaImage}
            htmlElement={null}
            alt=""
            fill
            pictureClassName="absolute inset-0"
            size="(max-width: 760px) 100vw, (max-width: 980px) 50vw, 380px"
          />
        </div>
      )}
      <div className="about-card-body">
        {titleToUse && (
          <h3>
            <Link className={styles.link} href={`/${relationTo}/${slug}`}>
              {titleToUse}
            </Link>
          </h3>
        )}
        {categoryTitles.length > 0 && (
          <p className={styles.meta}>
            <span>{categoryTitles.join(', ')}</span>
          </p>
        )}
        {/* Replace non-breaking spaces so long descriptions can wrap. */}
        {description && <p className={styles.summary}>{description.replace(/\s/g, ' ')}</p>}
      </div>
    </article>
  )
}
