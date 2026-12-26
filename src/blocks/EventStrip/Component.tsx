import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { EventStripBlock as EventStripBlockProps } from '@/payload-types'

import { EventCard } from '@/components/EventCard'
import { EventStack } from '@/components/EventStack'
import { SectionHead } from '@/components/lucenta/ui'

import { selectStripEvents } from './selectEvents'

const stackLimit = 4
const cardLimit = 3

async function findEvents(show: EventStripBlockProps['show']) {
  if (!process.env.DATABASE_URL) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'events',
      depth: 1,
      draft: false,
      limit: 50,
      overrideAccess: false,
      pagination: false,
      sort: '-startDate',
      where: { _status: { equals: 'published' } },
      select: {
        title: true,
        slug: true,
        startDate: true,
        endDate: true,
        summary: true,
        bannerImage: true,
        eventType: true,
        venue: true,
        registrationForm: true,
      },
    })
    return selectStripEvents(docs, show)
  } catch (error) {
    console.warn('[EventStripBlock] Failed to fetch events:', error)
    return []
  }
}

// Published events: large stacked cards on the home page, a row of three elsewhere.
export const EventStripBlock: React.FC<EventStripBlockProps & { stackEvents?: boolean }> = async ({
  heading,
  intro,
  show,
  stackEvents,
}) => {
  const events = (await findEvents(show)).map(({ event }) => event)

  return (
    <section className="l-section">
      <div className="l-shell">
        <SectionHead title={heading} link={{ label: 'All events', href: '/events' }} />
        {intro && <p className="l-lead mt-6 max-w-[46ch]">{intro}</p>}
        <div className="mt-[clamp(2.5rem,5vw,4.5rem)]">
          {!events.length ? (
            <p className="l-lead border-t border-line pt-6">
              Nothing to show yet. New workshops, contests and talks are announced here first.
            </p>
          ) : stackEvents ? (
            <EventStack events={events.slice(0, stackLimit)} />
          ) : (
            <div className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, cardLimit).map((event) => (
                <EventCard event={event} key={event.id} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
