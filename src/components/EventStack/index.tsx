import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React, { ViewTransition } from 'react'

import type { Event } from '@/payload-types'

import { eventStatusLabel, eventTypeLabels } from '@/components/EventCard'
import { formatEventDate } from '@/components/EventCard/eventDate'
import { pad } from '@/components/lucenta/ui'
import { Media } from '@/components/Media'

export type StackEvent = Pick<
  Event,
  | 'id'
  | 'title'
  | 'slug'
  | 'summary'
  | 'venue'
  | 'startDate'
  | 'endDate'
  | 'eventType'
  | 'bannerImage'
  | 'registrationForm'
>

// Lucenta's full-width project cards. Posters carry their own text, so each shows whole on a
// blurred copy of itself instead of filling the card.
export const EventStack: React.FC<{ events: StackEvent[] }> = ({ events }) => (
  <div className="grid gap-[clamp(1rem,2vw,1.5rem)]">
    {events.map((event, i) => {
      const poster = typeof event.bannerImage === 'object' ? event.bannerImage : null
      const status = eventStatusLabel(event)
      return (
        <article className="l-stack-card l-reveal" key={event.id}>
          <Link href={`/events/${event.slug}`} className="l-stack-inner group">
            {poster && (
              <ViewTransition name={`poster-${event.id}`} share="poster" default="none">
                <div className="l-media l-poster absolute! inset-0 rounded-[inherit]">
                  <Media resource={poster} htmlElement={null} alt="" fill size="64px" />
                  <Media
                    resource={poster}
                    htmlElement={null}
                    alt=""
                    fill
                    size="(max-width: 760px) 95vw, 60vw"
                    imgClassName="l-zoom-img"
                  />
                </div>
              </ViewTransition>
            )}
            <div className="l-stack-overlay">
              <div className="flex items-start justify-between gap-4">
                <span className="l-meta text-white/85">
                  {pad(i + 1)} / {pad(events.length)}
                </span>
                <ul className="flex flex-wrap justify-end gap-1.5">
                  <li className="l-chip l-chip-solid">
                    {eventTypeLabels[event.eventType] ?? event.eventType}
                  </li>
                  {status && <li className="l-chip l-chip-solid">{status}</li>}
                </ul>
              </div>
              <div className="flex items-end justify-between gap-6">
                <div className="max-w-[46rem]">
                  <p className="l-subhead text-[clamp(1.05rem,0.9rem+0.7vw,1.5rem)] text-white/90">
                    {event.summary}
                  </p>
                  <h3 className="l-display l-display-xl mt-2">{event.title}</h3>
                </div>
                <div className="hidden flex-col items-end gap-4 sm:flex">
                  <span className="l-meta text-right text-white/85">
                    {event.venue && `${event.venue} · `}
                    <time dateTime={event.startDate}>{formatEventDate(event.startDate)}</time>
                  </span>
                  <span className="l-arrow-circle l-stack-arrow">
                    <ArrowUpRight className="size-5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </article>
      )
    })}
  </div>
)
