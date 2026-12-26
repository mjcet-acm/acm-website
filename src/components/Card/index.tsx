import React from 'react'

import type { Post } from '@/payload-types'

import { WorkCard } from '@/components/lucenta/WorkCard'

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
    <WorkCard
      className={className}
      href={`/${relationTo}/${slug}`}
      title={titleToUse ?? ''}
      // Replace non-breaking spaces so long descriptions can wrap.
      summary={description?.replace(/\s/g, ' ')}
      meta={categoryTitles.join(', ')}
      image={metaImage && typeof metaImage === 'object' ? metaImage : null}
    />
  )
}
