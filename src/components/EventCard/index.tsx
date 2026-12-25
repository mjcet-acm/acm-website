import React from 'react'
import Link from 'next/link'

import type { Event } from '@/payload-types'

import { Media } from '@/components/Media'
import { hasEventStarted, isEventOver } from '@/utilities/eventStatus'

import { formatEventDate } from './eventDate'
import styles from './index.module.css'

export const eventTypeLabels: Record<Event['eventType'], string> = {
  workshop: 'Workshop',
  hackathon: 'Hackathon',
  contest: 'Contest',
  webinar: 'Tech talk',
  symposium: 'Symposium',
}

export const eventStatusLabel = (
  event: Pick<Event, 'startDate' | 'endDate' | 'registrationForm'>,
): string | null => {
  if (!hasEventStarted(event)) return event.registrationForm ? 'Registration open' : null
  return isEventOver(event) ? null : 'Happening now'
}

// One event in the search results: poster, title, date and venue, summary. The whole card is the link.
export const EventCard: React.FC<{ event: Event }> = ({ event }) => {
  const { title, slug, bannerImage, eventType, startDate, venue, summary } = event
  const status = eventStatusLabel(event)

  return (
    <article className={`about-card ${styles.card}`}>
      <div className={`about-card-media ${styles.media}`}>
        {bannerImage && typeof bannerImage === 'object' && (
          <Media
            resource={bannerImage}
            htmlElement={null}
            alt=""
            fill
            size="(max-width: 760px) 100vw, (max-width: 980px) 50vw, 380px"
          />
        )}
        {status && <span className={styles.status}>{status}</span>}
      </div>
      <div className="about-card-body">
        <h3>
          <Link className={styles.link} href={`/events/${slug}`}>
            {title}
          </Link>
        </h3>
        <p className={styles.meta}>
          <span>{eventTypeLabels[eventType] ?? eventType}</span>
          <time dateTime={startDate}>{formatEventDate(startDate)}</time>
          {venue && <span>{venue}</span>}
        </p>
        {summary && <p className={styles.summary}>{summary}</p>}
      </div>
    </article>
  )
}
