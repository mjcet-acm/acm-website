import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import type { Event, EventStripBlock as EventStripBlockProps } from '@/payload-types'

import { EventStack } from '@/components/EventStack'
import { SectionHead } from '@/components/lucenta/ui'
import { Media } from '@/components/Media'
import { PauseOffscreen } from '@/heros/Home/PauseOffscreen'

import { selectStripEvents } from './selectEvents'
import styles from './Component.module.css'

type Tile = {
  key: string
  href?: string
  media?: Event['bannerImage']
  eyebrow: string
  title: string
  description: string
}

// Enough tiles in each half of the moving track to cover a wide screen.
const minTilesPerHalf = 8
const secondsPerTile = 7
const stackLimit = 4

const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
})

// Shown only while no event is published; nothing is written to the Events collection.
const placeholderTiles: Tile[] = Array.from({ length: 4 }, (_, i) => ({
  key: `placeholder-${i}`,
  eyebrow: '[Date]',
  title: '[Event name]',
  description: 'Publish an event in Admin > Events to replace this card.',
}))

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

function EventTile({ tile, duplicate = false }: { tile: Tile; duplicate?: boolean }) {
  const content = (
    <>
      <div className={styles.media}>
        {tile.media && typeof tile.media === 'object' ? (
          <Media
            resource={tile.media}
            htmlElement={null}
            fill
            size="(max-width: 760px) 82vw, 390px"
            imgClassName="object-contain"
          />
        ) : (
          <span className={styles.placeholder} aria-hidden="true">
            Event photo
          </span>
        )}
      </div>
      <div className={`event-caption ${styles.caption}`}>
        <p>{tile.eyebrow}</p>
        <h3>{tile.title}</h3>
        <span>{tile.description}</span>
      </div>
    </>
  )

  return tile.href ? (
    <Link className="photo-tile" href={tile.href} tabIndex={duplicate ? -1 : undefined}>
      {content}
    </Link>
  ) : (
    <figure className="photo-tile">{content}</figure>
  )
}

// A moving strip of published events, or placeholder cards while there are none.
export const EventStripBlock: React.FC<EventStripBlockProps & { stackEvents?: boolean }> = async ({
  heading,
  intro,
  show,
  stackEvents,
}) => {
  const events = await findEvents(show)
  if (stackEvents && events.length) {
    return (
      <section className="l-section">
        <div className="l-shell">
          <SectionHead title={heading} link={{ label: 'All events', href: '/events' }} />
          <div className="mt-[clamp(2.5rem,5vw,4.5rem)]">
            <EventStack events={events.slice(0, stackLimit).map(({ event }) => event)} />
          </div>
        </div>
      </section>
    )
  }

  const found: Tile[] = events.map(({ event, upcoming }) => ({
    key: String(event.id),
    href: `/events/${event.slug}`,
    media: event.bannerImage,
    // Date only: past events without a known start time are stored at midnight.
    eyebrow: `${upcoming ? 'Upcoming · ' : ''}${formatDate.format(new Date(event.startDate))}`,
    title: event.title,
    description: event.summary,
  }))
  const tiles = found.length ? found : placeholderTiles
  // The track moves by half its width, so it holds an even number of identical sequences.
  const halves = Math.ceil(minTilesPerHalf / tiles.length)
  const sequences = halves * 2

  return (
    <section className={`section ${styles.strip}`}>
      <PauseOffscreen />
      <div className="container-wide section-heading-row">
        <div>
          <h2>{heading}</h2>
        </div>
        {intro && <p>{intro}</p>}
      </div>
      <div className="photo-strip">
        <div
          className="photo-track"
          style={{ animationDuration: `${halves * tiles.length * secondsPerTile}s` }}
        >
          {Array.from({ length: sequences }, (_, copy) => (
            <div className="photo-sequence" aria-hidden={copy > 0 || undefined} key={copy}>
              {tiles.map((tile) => (
                <EventTile tile={tile} duplicate={copy > 0} key={tile.key} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
