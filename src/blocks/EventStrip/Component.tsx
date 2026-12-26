import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { EventStripBlock as EventStripBlockProps } from '@/payload-types'

import { EventCard } from '@/components/EventCard'
import { EventStack } from '@/components/EventStack'
import { SectionHead } from '@/components/lucenta/ui'
import { cn } from '@/utilities/ui'

import { selectStripEvents } from './selectEvents'

const stackLimit = 4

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

// Published events: the home page shows the first few as large cards; the rest, and every event
// elsewhere, sit in a row that scrolls sideways.
export const EventStripBlock: React.FC<EventStripBlockProps & { stackEvents?: boolean }> = async ({
  heading,
  intro,
  show,
  stackEvents,
}) => {
  const events = (await findEvents(show)).map(({ event }) => event)
  const large = stackEvents ? events.slice(0, stackLimit) : []
  const row = events.slice(large.length)

  return (
    <section className="l-section">
      <div className="l-shell">
        <SectionHead title={heading} link={{ label: 'All events', href: '/events' }} />
        {intro && <p className="l-lead mt-6 max-w-[46ch]">{intro}</p>}
        <div className="mt-[clamp(2.5rem,5vw,4.5rem)]">
          {!events.length && (
            <p className="l-lead border-t border-line pt-6">
              Nothing to show yet. New workshops, contests and talks are announced here first.
            </p>
          )}
          {large.length > 0 && <EventStack events={large} />}
          {row.length > 0 && (
            <ul
              className={cn(
                'flex snap-x gap-6 overflow-x-auto pb-6',
                large.length > 0 && 'mt-[clamp(2.5rem,5vw,4.5rem)]',
              )}
            >
              {row.map((event) => (
                <li className="w-[min(24rem,82vw)] flex-none snap-start" key={event.id}>
                  <EventCard event={event} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
