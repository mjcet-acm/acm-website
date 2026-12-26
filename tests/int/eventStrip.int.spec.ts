// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { selectStripEvents, stripLimit } from '@/blocks/EventStrip/selectEvents'

const now = new Date('2026-12-22T12:00:00Z')
const events = [
  { id: 'old', startDate: '2025-11-17T00:00:00+05:30' },
  { id: 'next', startDate: '2027-01-10T10:00:00Z' },
  { id: 'ongoing', startDate: '2026-12-22T11:00:00Z', endDate: '2026-12-22T15:00:00Z' },
  { id: 'recent', startDate: '2026-12-01T10:00:00Z' },
]

const ids = (selected: ReturnType<typeof selectStripEvents<(typeof events)[number]>>) =>
  selected.map(({ event, upcoming }) => `${event.id}:${upcoming ? 'up' : 'past'}`)

describe('event strip selection', () => {
  it('shows upcoming soonest first, then past most recent first', () => {
    expect(ids(selectStripEvents(events, 'recent', now))).toEqual([
      'ongoing:up',
      'next:up',
      'recent:past',
      'old:past',
    ])
  })

  it('leaves out past events when the officer chose upcoming only', () => {
    expect(ids(selectStripEvents(events, 'upcoming', now))).toEqual(['ongoing:up', 'next:up'])
  })

  it('is empty without events, so the block says nothing is scheduled', () => {
    expect(selectStripEvents([], 'recent', now)).toEqual([])
  })

  it('caps the strip length', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({
      id: String(i),
      startDate: new Date(Date.UTC(2026, 0, i + 1)).toISOString(),
    }))
    expect(selectStripEvents(many, 'recent', now)).toHaveLength(stripLimit)
  })
})
