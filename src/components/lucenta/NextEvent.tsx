import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { type CSSProperties } from 'react'

import { formatEventDate, isDateOnly } from '@/components/EventCard/eventDate'
import { hasEventStarted, splitEvents } from '@/utilities/eventStatus'
import { posterColor } from '@/utilities/posterColor'
import { cn } from '@/utilities/ui'

import { Countdown } from './Countdown'
import { LinkButton } from './ui'
import { Poster } from './WorkCard'

async function findNext() {
  if (!process.env.DATABASE_URL) return null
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
        summary: true,
        startDate: true,
        endDate: true,
        venue: true,
        bannerImage: true,
        registrationForm: true,
      },
    })
    return splitEvents(docs).upcoming[0] ?? null
  } catch (error) {
    console.warn('[NextEvent] Failed to fetch events:', error)
    return null
  }
}

// The next event in its poster's colour, under the hero. Nothing shows when none is scheduled.
export async function NextEvent() {
  const event = await findNext()
  if (!event) return null
  const { color, ink } = await posterColor(event.bannerImage)
  const canRegister = event.registrationForm && !hasEventStarted(event)
  const now = new Date().getTime()

  return (
    <section
      className={cn('l-on-tint', `l-ink-${ink}`)}
      style={{ '--tint': color } as CSSProperties}
      data-header-tone={ink === 'light' ? 'dark' : 'light'}
      aria-labelledby="next-event"
    >
      <div className="l-shell grid items-center gap-10 py-[clamp(3rem,7vw,7rem)] lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="l-meta">
            Next event · {formatEventDate(event.startDate)}
            {event.venue && ` · ${event.venue}`}
          </p>
          <h2 id="next-event" className="l-display l-display-xl mt-4">
            {event.title}
          </h2>
          <p className="l-lead mt-5 mb-8 max-w-[44ch]">{event.summary}</p>
          <Countdown to={event.startDate} now={now} daysOnly={isDateOnly(event.startDate)} />
          <LinkButton
            href={`/events/${event.slug}`}
            label={canRegister ? 'Register' : 'See the details'}
            className="mt-10"
          />
        </div>
        {event.bannerImage && typeof event.bannerImage === 'object' && (
          <div className="l-media l-card-media l-poster-whole lg:col-span-5">
            <Poster poster={event.bannerImage} size="(max-width: 1024px) 100vw, 40vw" />
          </div>
        )}
      </div>
    </section>
  )
}
