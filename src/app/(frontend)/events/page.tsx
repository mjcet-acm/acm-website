import React from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Event } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { EventCard } from '@/components/EventCard'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PageHero } from '@/components/PageHero'
import { RenderHero } from '@/heros/RenderHero'
import { splitEvents } from '@/utilities/eventStatus'
import { generateMeta } from '@/utilities/generateMeta'
import { queryPageBySlug } from '@/utilities/queryPageBySlug'

export const dynamic = 'force-dynamic'

const fallbackMeta: Metadata = {
  title: 'Events | MJCET ACM Student Chapter',
  description:
    'Workshops, coding contests, hackathons and talks run by the MJCET ACM Student Chapter.',
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await queryPageBySlug({ slug: 'events' })
  return page?.meta?.title ? generateMeta({ doc: page }) : fallbackMeta
}

async function findEvents(): Promise<Event[]> {
  if (!process.env.DATABASE_URL) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'events',
      depth: 1,
      draft: false,
      limit: 200,
      overrideAccess: false,
      pagination: false,
      sort: 'startDate',
      where: { _status: { equals: 'published' } },
    })
    return docs
  } catch (error) {
    console.warn('[EventsPage] Failed to fetch events:', error)
    return []
  }
}

function EventGrid({ events }: { events: Event[] }) {
  return (
    <div className="about-card-grid">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  )
}

const count = (n: number) => `${n} ${n === 1 ? 'event' : 'events'}`

export default async function EventsPage() {
  const [{ isEnabled: draft }, page, events] = await Promise.all([
    draftMode(),
    queryPageBySlug({ slug: 'events' }),
    findEvents(),
  ])
  const { upcoming, past } = splitEvents(events)

  return (
    <article>
      {draft && <LivePreviewListener />}
      {page?.hero && page.hero.type !== 'none' ? (
        <RenderHero {...page.hero} />
      ) : (
        <PageHero title="Events" description={fallbackMeta.description as string} />
      )}

      <section className="section" aria-labelledby="upcoming-events">
        <div className="container-wide">
          <div className="section-heading-row">
            <h2 id="upcoming-events">Upcoming</h2>
            {upcoming.length > 0 && <p>{count(upcoming.length)}</p>}
          </div>
          {upcoming.length > 0 ? (
            <EventGrid events={upcoming} />
          ) : (
            <div className="empty-event">
              <span className="event-bracket" aria-hidden="true">
                [
              </span>
              <div>
                <h3>Nothing scheduled yet</h3>
                <p>New workshops, contests and talks are announced here first.</p>
              </div>
              <span className="event-bracket" aria-hidden="true">
                ]
              </span>
            </div>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="section" aria-labelledby="past-events">
          <div className="container-wide">
            <div className="section-heading-row">
              <h2 id="past-events">Past events</h2>
              <p>{count(past.length)}</p>
            </div>
            <EventGrid events={past} />
          </div>
        </section>
      )}

      {page?.layout && <RenderBlocks blocks={page.layout} />}
    </article>
  )
}
