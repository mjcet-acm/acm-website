import configPromise from '@payload-config'
import { ArrowUpRight } from 'lucide-react'
import { getPayload } from 'payload'
import React from 'react'

import type { InitiativesBlock as InitiativesBlockProps } from '@/payload-types'

import { pad } from '@/components/lucenta/ui'
import { Media } from '@/components/Media'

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

// Lucenta's services list: large numbered rows, with the row's picture trailing the pointer.
export const InitiativesBlock: React.FC<InitiativesBlockProps> = async ({
  heading,
  initiatives,
}) => {
  if (!initiatives?.length) return null
  const events = await findEvents(initiatives.map(({ name }) => name))
  const rows = initiatives.map((item, i) => {
    const event = events.find(({ title }) => title === item.name)
    const image = item.logo || event?.bannerImage
    return {
      key: item.id ?? String(i),
      name: item.name,
      description: item.description,
      href: item.url || (event && `/events/${event.slug}`),
      image: image && typeof image === 'object' ? image : null,
    }
  })

  return (
    <section
      className="l-on-ink l-section relative"
      data-follow
      data-header-tone="dark"
      aria-label={heading || 'Initiatives'}
    >
      <div className="l-shell">
        {heading && <h2 className="l-display l-display-lg l-reveal">{heading}</h2>}
        <ul className="mt-[clamp(2.5rem,5vw,4.5rem)] border-t border-line">
          {rows.map((row, i) => {
            const content = (
              <>
                <span className="l-meta pt-[0.4em]" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <span
                  className="l-display l-display-lg l-service-title"
                  role="heading"
                  aria-level={heading ? 3 : 2}
                >
                  {row.name}
                </span>
                <span className="l-service-summary text-mute">{row.description}</span>
                {row.href && (
                  <span className="l-arrow-circle l-service-arrow" aria-hidden="true">
                    <ArrowUpRight className="size-5" />
                  </span>
                )}
              </>
            )
            return (
              <li className="border-b border-line" key={row.key}>
                {row.href ? (
                  <a
                    href={row.href}
                    className="l-service-row group"
                    data-follow-key={row.key}
                    {...(/^https?:/i.test(row.href) ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    {content}
                  </a>
                ) : (
                  <div className="l-service-row" data-follow-key={row.key}>
                    {content}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="l-follow-float" data-follow-float aria-hidden="true">
        {rows.map(
          (row) =>
            row.image && (
              <span data-follow-image={row.key} key={row.key}>
                <Media resource={row.image} htmlElement={null} alt="" fill size="24rem" />
              </span>
            ),
        )}
      </div>
    </section>
  )
}
