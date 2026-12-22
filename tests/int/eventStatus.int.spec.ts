// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { eventEnd, hasEventStarted, isEventOver, splitEvents } from '@/utilities/eventStatus'

const now = new Date('2026-12-22T12:00:00Z')

describe('event status', () => {
  it('defaults the end to two hours after the start', () => {
    expect(eventEnd({ startDate: '2026-12-22T10:00:00Z' }).toISOString()).toBe(
      '2026-12-22T12:00:00.000Z',
    )
  })

  it('keeps a started event upcoming until it ends, but closes registration', () => {
    const ongoing = { startDate: '2026-12-22T11:00:00Z', endDate: '2026-12-22T15:00:00Z' }
    expect(hasEventStarted(ongoing, now)).toBe(true)
    expect(isEventOver(ongoing, now)).toBe(false)
  })

  it('treats an event without an end as over two hours after it starts', () => {
    expect(isEventOver({ startDate: '2026-12-22T10:30:00Z' }, now)).toBe(false)
    expect(isEventOver({ startDate: '2026-12-22T09:59:00Z' }, now)).toBe(true)
  })

  it('orders upcoming soonest first and past most recent first', () => {
    const events = [
      { id: 'old', startDate: '2026-01-01T10:00:00Z' },
      { id: 'later', startDate: '2027-02-01T10:00:00Z' },
      { id: 'recent', startDate: '2026-12-01T10:00:00Z' },
      { id: 'soon', startDate: '2026-12-23T10:00:00Z' },
    ]
    const { upcoming, past } = splitEvents(events, now)
    expect(upcoming.map((e) => e.id)).toEqual(['soon', 'later'])
    expect(past.map((e) => e.id)).toEqual(['recent', 'old'])
  })
})
