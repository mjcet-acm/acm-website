import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { Search } from '@/search/Component'
import { PageHero } from '@/components/PageHero'
import { CardPostData } from '@/components/Card'
import { EventCard } from '@/components/EventCard'
import type { Event } from '@/payload-types'

type Args = {
  searchParams: Promise<{
    q?: string | string[]
  }>
}
export default async function Page({ searchParams: searchParamsPromise }: Args) {
  const { q } = await searchParamsPromise
  const query = typeof q === 'string' ? q.trim() : ''
  let posts: { docs: unknown[] } = { docs: [] }
  let events: Event[] = []

  if (process.env.DATABASE_URL) {
    try {
      const payload = await getPayload({ config: configPromise })
      if (query) {
        const found = await payload.find({
          collection: 'events',
          depth: 1,
          limit: 12,
          overrideAccess: false,
          pagination: false,
          sort: '-startDate',
          where: {
            and: [
              { _status: { equals: 'published' } },
              {
                or: [
                  { title: { like: query } },
                  { summary: { like: query } },
                  { venue: { like: query } },
                ],
              },
            ],
          },
        })
        events = found.docs
      }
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
        {events.length > 0 && (
          <div>
            <h2 className="sr-only">Events</h2>
            <div className="l-shell grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </div>
        )}
        {events.length > 0 && results.length > 0 && <div className="mt-14" />}
        {results.length > 0 && <CollectionArchive posts={results} />}
        {!events.length && !results.length && (
          <p className="container-wide text-muted-foreground" role="status">
            {query ? `Nothing matches “${query}”.` : 'Type to search events and posts.'}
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
