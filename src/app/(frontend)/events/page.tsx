import React from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Event } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { eventStatusLabel, eventTypeLabels } from '@/components/EventCard'
import { formatEventDate } from '@/components/EventCard/eventDate'
import { EventStack } from '@/components/EventStack'
import { EventIndex, type IndexEvent } from '@/components/lucenta/EventIndex'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PageHero } from '@/components/PageHero'
import { RenderHero } from '@/heros/RenderHero'
import { splitEvents } from '@/utilities/eventStatus'
import { generateMeta } from '@/utilities/generateMeta'
import { posterColor } from '@/utilities/posterColor'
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

const yearFormat = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'Asia/Kolkata' })

const toIndexEvent = async (event: Event): Promise<IndexEvent> => ({
  ...(await posterColor(event.bannerImage)),
  id: event.id,
  slug: event.slug ?? '',
  title: event.title,
  summary: event.summary,
  type: eventTypeLabels[event.eventType] ?? event.eventType,
  date: formatEventDate(event.startDate),
  year: yearFormat.format(new Date(event.startDate)),
  status: eventStatusLabel(event),
  venue: event.venue,
  poster: typeof event.bannerImage === 'object' ? event.bannerImage : null,
})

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

      <section
        className="l-shell pt-[clamp(3rem,6vw,5rem)] pb-[clamp(4rem,8vw,8rem)]"
        aria-labelledby="upcoming-events"
      >
        <h2 id="upcoming-events" className="l-display l-display-lg">
          Upcoming
        </h2>
        <div className="mt-10">
          {upcoming.length > 0 ? (
            <EventStack events={upcoming} />
          ) : (
            <p className="l-lead border-t border-line pt-6">
              Nothing scheduled yet. New workshops, contests and talks are announced here first.
            </p>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="l-shell pb-[clamp(5rem,10vw,10rem)]" aria-labelledby="past-events">
          <h2 id="past-events" className="l-display l-display-lg mb-10">
            Past events
          </h2>
          <EventIndex events={await Promise.all(past.map(toIndexEvent))} />
        </section>
      )}

      {page?.layout && <RenderBlocks blocks={page.layout} />}
    </article>
  )
}
