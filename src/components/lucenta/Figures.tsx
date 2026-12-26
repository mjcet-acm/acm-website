import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

// Counted from what is published, so the numbers stay true as officers add events and people.
async function figures() {
  const years = { value: new Date().getFullYear() - 2014, label: 'Years on campus' }
  if (!process.env.DATABASE_URL) return [years]
  try {
    const payload = await getPayload({ config: configPromise })
    const published = { _status: { equals: 'published' as const } }
    const [events, team] = await Promise.all([
      payload.count({ collection: 'events', overrideAccess: false, where: published }),
      payload.find({
        collection: 'team',
        depth: 0,
        overrideAccess: false,
        pagination: false,
        where: { and: [published, { tier: { not_equals: 'faculty' } }] },
        select: { academicYear: true, name: true },
      }),
    ])
    const committees = new Set(team.docs.map((m) => m.academicYear).filter(Boolean))
    // One person may have a record for each year they served.
    const students = new Set(team.docs.map((m) => m.name.trim().toLowerCase()))
    return [
      years,
      { value: events.totalDocs, label: 'Events on record' },
      { value: committees.size, label: 'Committees listed' },
      { value: students.size, label: 'Student members' },
    ].filter(({ value }) => value > 0)
  } catch (error) {
    console.warn('[Figures] Failed to count:', error)
    return [years]
  }
}

// Lucenta's row of counters.
export async function Figures() {
  return (
    <section className="l-shell pb-[clamp(3rem,6vw,6rem)]" aria-label="The chapter in numbers">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-12 border-t border-line pt-10 lg:grid-cols-4">
        {(await figures()).map(({ value, label }) => (
          <div className="flex flex-col" key={label}>
            <dt className="l-meta">{label}</dt>
            <dd className="l-display l-display-lg mt-auto pt-4">
              <span data-count={value}>{value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
