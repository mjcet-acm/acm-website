import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { InitiativesBlock as InitiativesBlockProps } from '@/payload-types'

import { cn } from '@/utilities/ui'

import { InitiativeRows } from './InitiativeRows'
import styles from './styles.module.css'

// Published events with the same names lend their poster and link to the rows.
async function findEvents(names: string[]) {
  if (!process.env.DATABASE_URL) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'events',
      depth: 1,
      draft: false,
      overrideAccess: false,
      pagination: false,
      sort: '-startDate',
      where: { and: [{ _status: { equals: 'published' } }, { title: { in: names } }] },
      select: { title: true, slug: true, bannerImage: true },
    })
    return docs
  } catch (error) {
    console.warn('[InitiativesBlock] Failed to fetch events:', error)
    return []
  }
}

// A block with a heading (e.g. "Past projects") continues the list above it.
export const InitiativesBlock: React.FC<InitiativesBlockProps> = async ({
  heading,
  initiatives,
}) => {
  if (!initiatives?.length) return null
  const events = await findEvents(initiatives.map(({ name }) => name))

  return (
    <section
      className={cn('dark-band', styles.section, heading && styles.headed)}
      data-header-tone="dark"
    >
      <div className="container-wide">
        {heading && <h2 className={styles.heading}>{heading}</h2>}
        <InitiativeRows
          Title={heading ? 'h3' : 'h2'}
          rows={initiatives.map((item, i) => {
            const event = events.find(({ title }) => title === item.name)
            const image = item.logo || event?.bannerImage
            return {
              key: item.id ?? String(i),
              name: item.name,
              description: item.description,
              href: item.url || (event && `/events/${event.slug}`),
              image: typeof image === 'object' ? image : null,
            }
          })}
        />
      </div>
    </section>
  )
}
