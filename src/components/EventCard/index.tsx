import type { Event } from '@/payload-types'

import { WorkCard } from '@/components/lucenta/WorkCard'
import { hasEventStarted, isEventOver } from '@/utilities/eventStatus'
import { posterColor } from '@/utilities/posterColor'

import { formatEventDate } from './eventDate'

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

// One event as a card, in search results and on the Contact page.
export async function EventCard({
  event,
}: {
  event: Pick<
    Event,
    | 'id'
    | 'title'
    | 'slug'
    | 'summary'
    | 'startDate'
    | 'endDate'
    | 'eventType'
    | 'bannerImage'
    | 'registrationForm'
    | 'venue'
  >
}) {
  const { color } = await posterColor(event.bannerImage)
  return (
    <WorkCard
      href={`/events/${event.slug}`}
      title={event.title}
      summary={event.summary}
      meta={[
        eventStatusLabel(event),
        eventTypeLabels[event.eventType] ?? event.eventType,
        formatEventDate(event.startDate),
        event.venue,
      ]
        .filter(Boolean)
        .join(' · ')}
      image={typeof event.bannerImage === 'object' ? event.bannerImage : null}
      color={color}
      transitionName={`poster-${event.id}`}
    />
  )
}
