import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { type CSSProperties } from 'react'

import { LinkButton } from './ui'

const words =
  'We are the ACM student chapter of Muffakham Jah College. We promote interdisciplinary computing and professional development on campus, through workshops, contests, talks and projects students build together.'.split(
    ' ',
  )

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
        select: { academicYear: true },
      }),
    ])
    const committees = new Set(team.docs.map((m) => m.academicYear).filter(Boolean))
    return [
      years,
      { value: events.totalDocs, label: 'Events on record' },
      { value: committees.size, label: 'Committees listed' },
      { value: team.docs.length, label: 'Student roles filled' },
    ].filter(({ value }) => value > 0)
  } catch (error) {
    console.warn('[Manifesto] Failed to count:', error)
    return [years]
  }
}

// Lucenta's paragraph that lights up word by word, and its row of counters.
export async function Manifesto() {
  return (
    <section className="l-section" aria-label="About the chapter">
      <div className="l-shell">
        <p
          className="l-display l-manifesto max-w-[30ch]"
          data-words
          style={{ '--n': words.length } as CSSProperties}
        >
          {words.map((word, i) => (
            <span style={{ '--w': i } as CSSProperties} key={i}>{`${word} `}</span>
          ))}
        </p>
        <LinkButton href="/about" label="About the chapter" className="l-reveal mt-12" />
      </div>
      <dl className="l-shell mt-[clamp(4rem,8vw,8rem)] grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {(await figures()).map(({ value, label }) => (
          <div className="l-reveal flex flex-col" key={label}>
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
