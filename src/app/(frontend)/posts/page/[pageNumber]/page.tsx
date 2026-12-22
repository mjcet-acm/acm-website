import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { PageHero } from '@/components/PageHero'
import { notFound } from 'next/navigation'

export const revalidate = 600

type Args = {
  params: Promise<{
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { pageNumber } = await paramsPromise

  const sanitizedPageNumber = Number(pageNumber)

  if (!Number.isInteger(sanitizedPageNumber)) notFound()

  let posts: any = { docs: [], totalPages: 1 }

  if (process.env.DATABASE_URL) {
    try {
      const payload = await getPayload({ config: configPromise })
      posts = await payload.find({
        collection: 'posts',
        depth: 1,
        limit: 12,
        page: sanitizedPageNumber,
        overrideAccess: false,
      })
    } catch (error) {
      console.warn(`[PostsPageNumber] Failed to fetch posts for page ${sanitizedPageNumber}:`, error)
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

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { pageNumber } = await paramsPromise
  return {
    title: `Posts, page ${pageNumber || ''} | MJCET ACM Student Chapter`,
  }
}

export async function generateStaticParams() {
  if (!process.env.DATABASE_URL) {
    return []
  }

  try {
    const payload = await getPayload({ config: configPromise })
    const { totalDocs } = await payload.count({
      collection: 'posts',
      overrideAccess: false,
    })

    const totalPages = Math.ceil(totalDocs / 12)

    const pages: { pageNumber: string }[] = []

    for (let i = 1; i <= totalPages; i++) {
      pages.push({ pageNumber: String(i) })
    }

    return pages
  } catch {
    return []
  }
}
