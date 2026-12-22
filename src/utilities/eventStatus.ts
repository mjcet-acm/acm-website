import { DEFAULT_EVENT_DURATION_MS } from './calendar'

type EventDates = { startDate: string; endDate?: string | null }

export const eventStart = (event: EventDates): Date => new Date(event.startDate)

// Events without an end time last the calendar default (two hours).
export const eventEnd = (event: EventDates): Date =>
  event.endDate
    ? new Date(event.endDate)
    : new Date(eventStart(event).getTime() + DEFAULT_EVENT_DURATION_MS)

// Registration closes when the event starts.
export const hasEventStarted = (event: EventDates, now: Date = new Date()): boolean =>
  eventStart(event).getTime() <= now.getTime()

// An event stays upcoming/ongoing until it ends.
export const isEventOver = (event: EventDates, now: Date = new Date()): boolean =>
  eventEnd(event).getTime() <= now.getTime()

// Upcoming and ongoing events soonest first, then past events most recent first.
export const splitEvents = <T extends EventDates>(events: T[], now: Date = new Date()) => {
  const upcoming = events
    .filter((e) => !isEventOver(e, now))
    .sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime())
  const past = events
    .filter((e) => isEventOver(e, now))
    .sort((a, b) => eventStart(b).getTime() - eventStart(a).getTime())
  return { upcoming, past }
}
