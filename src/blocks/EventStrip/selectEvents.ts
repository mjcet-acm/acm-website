import type { EventStripBlock } from '@/payload-types'

import { splitEvents } from '@/utilities/eventStatus'

export const stripLimit = 12

type Dated = { startDate: string; endDate?: string | null }

// Upcoming events soonest first, then (unless the officer chose upcoming only) the most recent past ones.
export const selectStripEvents = <T extends Dated>(
  events: T[],
  show: EventStripBlock['show'],
  now: Date = new Date(),
): { event: T; upcoming: boolean }[] => {
  const { upcoming, past } = splitEvents(events, now)
  return [
    ...upcoming.map((event) => ({ event, upcoming: true })),
    ...(show === 'upcoming' ? [] : past.map((event) => ({ event, upcoming: false }))),
  ].slice(0, stripLimit)
}
