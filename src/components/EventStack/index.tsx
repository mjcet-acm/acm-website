import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { Event } from '@/payload-types'

import { eventStatusLabel, eventTypeLabels } from '@/components/EventCard'
import { formatEventDate } from '@/components/EventCard/eventDate'
import { Media } from '@/components/Media'

import styles from './index.module.css'

const pad = (n: number) => String(n).padStart(2, '0')

type StackEvent = Pick<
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

// Full-width event cards that pin and stack while scrolling. Each takes its colour from its own poster.
export const EventStack: React.FC<{ events: StackEvent[] }> = ({ events }) => (
  <ol className={styles.stack}>
    {events.map((event, i) => {
      const poster = typeof event.bannerImage === 'object' ? event.bannerImage : null
      const status = eventStatusLabel(event)

      return (
        <li className={styles.item} key={event.id}>
          <article className={styles.card}>
            {poster && (
              <div className={styles.backdrop} aria-hidden="true">
                <Media resource={poster} htmlElement={null} alt="" fill size="64px" />
              </div>
            )}
            <div className={styles.copy}>
              <p className={styles.top}>
                <span aria-hidden="true">
                  {pad(i + 1)} / {pad(events.length)}
                </span>
                <span className={styles.chip}>
                  {eventTypeLabels[event.eventType] ?? event.eventType}
                </span>
                {status && <span className={styles.chip}>{status}</span>}
              </p>
              <div>
                <h3>
                  <Link className={styles.link} href={`/events/${event.slug}`}>
                    {event.title}
                  </Link>
                </h3>
                {event.summary && <p className={styles.summary}>{event.summary}</p>}
                <p className={styles.meta}>
                  <time dateTime={event.startDate}>{formatEventDate(event.startDate)}</time>
                  {event.venue && <span>{event.venue}</span>}
                </p>
              </div>
            </div>
            <div className={styles.poster}>
              {poster && (
                <Media
                  resource={poster}
                  htmlElement={null}
                  alt=""
                  fill
                  size="(max-width: 760px) 100vw, 600px"
                />
              )}
            </div>
            <span className={styles.arrow} aria-hidden="true">
              <ArrowUpRight />
            </span>
          </article>
        </li>
      )
    })}
  </ol>
)
