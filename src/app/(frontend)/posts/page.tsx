import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { PageHero } from '@/components/PageHero'

export const dynamic = 'force-dynamic'

export default async function Page() {
  let posts: any = { docs: [] }

  if (process.env.DATABASE_URL) {
    try {
      const payload = await getPayload({ config: configPromise })
      posts = await payload.find({
        collection: 'posts',
        depth: 1,
        limit: 12,
        overrideAccess: false,
        select: {
          title: true,
          slug: true,
          categories: true,
          meta: true,
        },
      })
    } catch (error) {
      console.warn('[PostsPage] Failed to fetch posts:', error)
    }
  }

  return (
    <article>
      <PageHero title="Posts" />
      <section className="section">
        <PageRange
          className="container-wide mb-8"
          collection="posts"
          currentPage={posts.page}
          limit={12}
          totalDocs={posts.totalDocs}
        />
        {posts.docs.length > 0 ? (
          <CollectionArchive posts={posts.docs} />
        ) : (
          <p className="container-wide text-muted-foreground">No posts yet.</p>
        )}
        {posts.page && posts.totalPages > 1 && (
          <Pagination className="container-wide" page={posts.page} totalPages={posts.totalPages} />
        )}
      </section>
    </article>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Posts | MJCET ACM Student Chapter',
  }
}
