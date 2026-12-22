import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { Search } from '@/search/Component'
import { PageHero } from '@/components/PageHero'
import { CardPostData } from '@/components/Card'

type Args = {
  searchParams: Promise<{
    q?: string | string[]
  }>
}
export default async function Page({ searchParams: searchParamsPromise }: Args) {
  const { q } = await searchParamsPromise
  const query = typeof q === 'string' ? q.trim() : ''
  let posts: { docs: unknown[] } = { docs: [] }

  if (process.env.DATABASE_URL) {
    try {
      const payload = await getPayload({ config: configPromise })
      posts = await payload.find({
        collection: 'search',
        depth: 1,
        limit: 12,
        overrideAccess: false,
        select: {
          title: true,
          slug: true,
          categories: true,
          meta: true,
        },
        // pagination: false reduces overhead if you don't need totalDocs
        pagination: false,
        ...(query
          ? {
              where: {
                or: [
                  {
                    title: {
                      like: query,
                    },
                  },
                  {
                    'meta.description': {
                      like: query,
                    },
                  },
                  {
                    'meta.title': {
                      like: query,
                    },
                  },
                  {
                    slug: {
                      like: query,
                    },
                  },
                ],
              },
            }
          : {}),
      })
    } catch (error) {
      console.warn('[SearchPage] Failed to fetch search results:', error)
    }
  }

  const results = (posts.docs ?? []) as CardPostData[]

  return (
    <article>
      <PageHero title="Search">
        <Search initialQuery={query} />
      </PageHero>
      <section className="section" aria-label="Results">
        {results.length > 0 ? (
          <CollectionArchive posts={results} />
        ) : (
          <p className="container-wide text-muted-foreground" role="status">
            {query ? `No posts match “${query}”.` : 'No posts yet.'}
          </p>
        )}
      </section>
    </article>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Search | MJCET ACM Student Chapter',
  }
}
