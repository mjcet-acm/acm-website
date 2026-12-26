import type { Team } from '@/payload-types'

// Display order and names of the departments; matches the Team collection's options.
const departments: Record<NonNullable<Team['department']>, string> = {
  technical: 'Technical',
  design: 'Design & Creative',
  prMedia: 'PR & Media',
  operations: 'Operations & Logistics',
  events: 'Events',
  marketing: 'Marketing',
  documentation: 'Documentation',
  hr: 'HR',
  socialMedia: 'Social Media & Digital',
  content: 'Content',
}

// An empty label means the group needs no heading of its own.
export type TeamGroup = { label: string; members: Team[] }
export type TeamPanel = { id: string; title: string; groups: TeamGroup[] }

const yearOf = (m: Team) => m.academicYear ?? ''
const byOrder = (a: Team, b: Team) => (a.order ?? 0) - (b.order ?? 0)

// Panels for the team accordion: the newest academic year first, then faculty, then older years.
// Within a year: governing body, then each department, then members without a department.
export function groupTeam(members: Team[]): TeamPanel[] {
  const sorted = [...members].sort(byOrder)
  const faculty = sorted.filter((m) => m.tier === 'faculty')
  const years = [
    ...new Set(sorted.filter((m) => m.tier !== 'faculty').map(yearOf)),
  ].sort((a, b) => b.localeCompare(a))

  const yearPanels = years.map((year): TeamPanel => {
    const inYear = sorted.filter((m) => m.tier !== 'faculty' && yearOf(m) === year)
    const team = inYear.filter((m) => m.tier === 'teamMember')
    const groups: TeamGroup[] = [
      { label: 'Governing body', members: inYear.filter((m) => m.tier === 'governingBody') },
      ...Object.entries(departments).map(([key, label]) => ({
        label,
        members: team.filter((m) => m.department === key),
      })),
      { label: 'Team', members: team.filter((m) => !m.department || !(m.department in departments)) },
    ]
    return {
      id: year,
      title: year ? `${year.replace('-', '–')} team` : 'Team',
      groups: groups.filter((g) => g.members.length > 0),
    }
  })

  const facultyPanel: TeamPanel[] = faculty.length
    ? [{ id: 'faculty', title: 'Faculty', groups: [{ label: '', members: faculty }] }]
    : []

  return [...yearPanels.slice(0, 1), ...facultyPanel, ...yearPanels.slice(1)]
}

export type TeamBoard = { title: string; members: Team[] }

// This year's governing body is shown as large portraits, so it leaves the list below.
export function splitBoard(panels: TeamPanel[]): { board: TeamBoard | null; panels: TeamPanel[] } {
  const [latest, ...rest] = panels
  const body = latest?.groups.find(({ label }) => label === 'Governing body')
  if (!body) return { board: null, panels }
  const groups = latest.groups.filter((group) => group !== body)
  return {
    board: { title: latest.title, members: body.members },
    panels: groups.length ? [{ ...latest, groups }, ...rest] : rest,
  }
}
