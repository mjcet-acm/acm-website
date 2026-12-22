import type { Post, ArchiveBlock as ArchiveBlockProps } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import RichText from '@/components/RichText'

import { CollectionArchive } from '@/components/CollectionArchive'

export const ArchiveBlock: React.FC<
  ArchiveBlockProps & {
    id?: string
  }
> = async (props) => {
  const { id, categories, introContent, limit: limitFromProps, populateBy, selectedDocs } = props

  const limit = limitFromProps || 3

  let posts: Post[] = []

  if (populateBy === 'collection') {
    if (process.env.DATABASE_URL) {
      try {
        const payload = await getPayload({ config: configPromise })

        const flattenedCategories = categories?.map((category) => {
          if (typeof category === 'object') return category.id
          else return category
        })

        const fetchedPosts = await payload.find({
          collection: 'posts',
          depth: 1,
          limit,
          overrideAccess: false,
          ...(flattenedCategories && flattenedCategories.length > 0
            ? {
                where: {
                  categories: {
                    in: flattenedCategories,
                  },
                },
              }
            : {}),
        })

        posts = fetchedPosts.docs
      } catch (error) {
        console.warn('[ArchiveBlock] Failed to fetch posts:', error)
      }
    }
  } else {
    if (selectedDocs?.length) {
      posts = selectedDocs.flatMap((post) => (typeof post.value === 'object' ? [post.value] : []))
    }
  }

  if (!posts.length) return null

  return (
    <div id={`block-${id}`}>
      {introContent && (
        <div className="container-wide mb-10 lg:mb-14">
          <RichText className="ms-0 max-w-[48rem]" data={introContent} enableGutter={false} />
        </div>
      )}
      <CollectionArchive posts={posts} />
    </div>
  )
}
