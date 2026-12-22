import React from 'react'

import type { Post } from '@/payload-types'

import { PageHero } from '@/components/PageHero'
import { formatAuthors } from '@/utilities/formatAuthors'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
})

// The inner-page photo band with the post's categories, authors and publish date under the title.
export const PostHero: React.FC<{
  post: Post
}> = ({ post }) => {
  const { categories, heroImage, populatedAuthors, publishedAt, title } = post

  const categoryTitles = (categories ?? []).flatMap((category) =>
    typeof category === 'object' && category?.title ? [category.title] : [],
  )
  const authors = populatedAuthors?.length ? formatAuthors(populatedAuthors) : ''
  const parts = [categoryTitles.join(', '), authors && `By ${authors}`].filter(Boolean)

  return (
    <PageHero title={title} media={heroImage}>
      {(parts.length > 0 || publishedAt) && (
        <p className="page-hero-description">
          {parts.join(' · ')}
          {publishedAt && (
            <>
              {parts.length > 0 && ' · '}
              <time dateTime={publishedAt}>{dateFormat.format(new Date(publishedAt))}</time>
            </>
          )}
        </p>
      )}
    </PageHero>
  )
}
