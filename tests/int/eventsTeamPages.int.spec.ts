// @vitest-environment node
import { describe, expect, it } from 'vitest'

import type { Team } from '@/payload-types'

import { formatEventDate, isDateOnly, schemaDate } from '@/components/EventCard/eventDate'
import { groupTeam, splitBoard } from '@/components/Team/groupTeam'

describe('event dates', () => {
  it('shows only the date for events stored at midnight in India', () => {
    const midnightIST = '2025-11-16T18:30:00.000Z'
    expect(isDateOnly(midnightIST)).toBe(true)
    expect(formatEventDate(midnightIST)).toBe('Mon, 17 Nov 2025')
    expect(schemaDate(midnightIST)).toBe('2025-11-17')
  })

  it('keeps the time, in IST, for timed events', () => {
    const tenThirtyIST = '2026-01-10T05:00:00.000Z'
    expect(isDateOnly(tenThirtyIST)).toBe(false)
    expect(formatEventDate(tenThirtyIST)).toMatch(/Sat, 10 Jan 2026.*10:30\s?am/i)
    expect(schemaDate(tenThirtyIST)).toBe(tenThirtyIST)
  })
})

let id = 0
const member = (data: Partial<Team>): Team =>
  ({ id: ++id, name: `Person ${id}`, role: 'Role', tier: 'teamMember', academicYear: '2026-2027', order: 10, ...data }) as Team

describe('groupTeam', () => {
  it('orders panels newest year, faculty, then older years, with groups inside a year', () => {
    const panels = groupTeam([
      member({ academicYear: '2024-2025', tier: 'governingBody' }),
      member({ tier: 'faculty', academicYear: '2026-2027', name: 'Prof' }),
      member({ department: 'technical', order: 2, name: 'Tech B' }),
      member({ department: 'technical', order: 1, name: 'Tech A' }),
      member({ tier: 'governingBody', name: 'Chair' }),
      member({ name: 'No department' }),
    ])

    expect(panels.map((p) => p.title)).toEqual(['2026–2027 team', 'Faculty', '2024–2025 team'])
    expect(panels[0].groups.map((g) => g.label)).toEqual(['Governing body', 'Technical', 'Team'])
    expect(panels[0].groups[1].members.map((m) => m.name)).toEqual(['Tech A', 'Tech B'])
    expect(panels[1].groups[0].members.map((m) => m.name)).toEqual(['Prof'])
  })

  it('moves the newest governing body into its own board', () => {
    const { board, panels } = splitBoard(
      groupTeam([
        member({ tier: 'governingBody', name: 'Chair' }),
        member({ tier: 'governingBody', academicYear: '2025-2026', name: 'Old chair' }),
      ]),
    )
    expect(board?.members.map((m) => m.name)).toEqual(['Chair'])
    expect(panels.map((p) => p.title)).toEqual(['2025–2026 team'])
  })

  it('returns no panels for an empty team', () => {
    expect(groupTeam([])).toEqual([])
    expect(splitBoard([])).toEqual({ board: null, panels: [] })
  })
})
