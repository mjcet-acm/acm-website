import React, { cache } from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

import type { Event } from '@/payload-types'

import { FormBlock } from '@/blocks/Form/Component'
import { eventTypeLabels } from '@/components/EventCard'
import { formatEventDate, isDateOnly, schemaDate } from '@/components/EventCard/eventDate'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { getGoogleCalendarUrl } from '@/utilities/calendar'
import { eventEnd, hasEventStarted, isEventOver } from '@/utilities/eventStatus'
import { getImageURL } from '@/utilities/generateMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'

import styles from './page.module.css'

// Re-render at least every minute so the form disappears soon after the event starts.
export const revalidate = 60

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateStaticParams() {
  if (!process.env.DATABASE_URL) {
    return []
  }

  try {
    const payload = await getPayload({ config: configPromise })
    const events = await payload.find({
      collection: 'events',
      draft: false,
      limit: 1000,
      overrideAccess: false,
      pagination: false,
      select: {
        slug: true,
      },
    })

    return events.docs.map(({ slug }) => ({ slug }))
  } catch {
    return []
  }
}

const queryEventBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  if (!process.env.DATABASE_URL) {
    return null
  }

  try {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'events',
      depth: 2,
      draft,
      limit: 1,
      overrideAccess: draft,
      pagination: false,
      where: {
        slug: {
          equals: slug,
        },
      },
    })

    return (result.docs?.[0] as Event) || null
  } catch (error) {
    console.warn(`[queryEventBySlug] Failed to fetch event "${slug}":`, error)
    return null
  }
})

// The next older published event, or the newest one from the oldest page.
async function findNextEvent(event: Event) {
  try {
    const payload = await getPayload({ config: configPromise })
    const find = async (older: boolean) =>
      (
        await payload.find({
          collection: 'events',
          depth: 1,
          draft: false,
          limit: 1,
          overrideAccess: false,
          pagination: false,
          sort: '-startDate',
          where: {
            and: [
              { _status: { equals: 'published' } },
              { id: { not_equals: event.id } },
              ...(older ? [{ startDate: { less_than: event.startDate } }] : []),
            ],
          },
          select: { title: true, slug: true, summary: true, bannerImage: true },
        })
      ).docs[0]
    return (await find(true)) ?? (await find(false)) ?? null
  } catch (error) {
    console.warn('[findNextEvent] Failed to fetch events:', error)
    return null
  }
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug } = await paramsPromise
  const event = await queryEventBySlug({ slug })

  if (!event) return { title: 'Event not found | MJCET ACM Student Chapter' }

  return {
    title: `${event.title} | MJCET ACM Student Chapter`,
    description: event.summary,
    openGraph: mergeOpenGraph({
      title: event.title,
      description: event.summary,
      images: [{ url: getImageURL(event.bannerImage) }],
    }),
  }
}

const locationLabels: Record<NonNullable<Event['locationType']>, string> = {
  'in-person': 'In person',
  online: 'Online',
  hybrid: 'In person and online',
}

export default async function EventDetailPage({ params: paramsPromise }: Args) {
  const { slug } = await paramsPromise
  const { isEnabled: draft } = await draftMode()
  const url = `/events/${slug}`
  const event = await queryEventBySlug({ slug })

  if (!event) return <PayloadRedirects url={url} />

  const { title, bannerImage, eventType, startDate, endDate, locationType, venue, summary, content, registrationForm } = event
  const next = await findNextEvent(event)
  const isPast = isEventOver(event)
  const registrationClosed = hasEventStarted(event)
  const poster = bannerImage && typeof bannerImage === 'object' ? bannerImage : null
  const form = registrationForm && typeof registrationForm === 'object' ? registrationForm : null

  const googleCalendarUrl = getGoogleCalendarUrl({
    title,
    description: summary,
    venue: venue || 'MJCET, Hyderabad',
    startDate,
    endDate,
  })

  // JSON-LD structured data for Google Search (schema.org/Event)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: title,
    startDate: schemaDate(startDate),
    endDate: endDate
      ? schemaDate(endDate)
      : isDateOnly(startDate)
        ? schemaDate(startDate)
        : eventEnd(event).toISOString(),
    eventAttendanceMode:
      locationType === 'online'
        ? 'https://schema.org/OnlineEventAttendanceMode'
        : locationType === 'hybrid'
          ? 'https://schema.org/MixedEventAttendanceMode'
          : 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: venue || 'Muffakham Jah College of Engineering and Technology',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Hyderabad',
        addressRegion: 'Telangana',
        addressCountry: 'IN',
      },
    },
    image: poster?.url ? [`${getServerSideURL()}${poster.url}`] : undefined,
    description: summary,
    organizer: {
      '@type': 'Organization',
      name: 'MJCET ACM Student Chapter',
      url: getServerSideURL(),
    },
  }

  return (
    <article>
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}

      <script
        type="application/ld+json"
        // Escape "<" so text from the CMS cannot close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <header className={styles.head} data-header-tone="overlay">
        {poster && (
          <div className={styles.tint} aria-hidden="true">
            <Media resource={poster} htmlElement={null} alt="" fill size="64px" />
          </div>
        )}
        <div className="container-wide">
          <p className={styles.chips}>
            <span>{eventTypeLabels[eventType] ?? eventType}</span>
            {isPast && <span>Past event</span>}
          </p>
          <h1>{title}</h1>
          <div className={styles.facts}>
            {summary && <p className={styles.summary}>{summary}</p>}
            <div>
            <dl className={styles.details}>
              <div>
                <dt>{endDate ? 'Starts' : 'Date'}</dt>
                <dd>
                  <time dateTime={startDate}>{formatEventDate(startDate)}</time>
                </dd>
              </div>
              {endDate && (
                <div>
                  <dt>Ends</dt>
                  <dd>
                    <time dateTime={endDate}>{formatEventDate(endDate)}</time>
                  </dd>
                </div>
              )}
              {venue && (
                <div>
                  <dt>Venue</dt>
                  <dd>{venue}</dd>
                </div>
              )}
              {locationType && (
                <div>
                  <dt>Format</dt>
                  <dd>{locationLabels[locationType]}</dd>
                </div>
              )}
            </dl>
            {!isPast && (
              <a className="button" href={googleCalendarUrl} target="_blank" rel="noopener noreferrer">
                Add to Google Calendar
                <svg className="external-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 12 12 4M5.5 4H12v6.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            )}
            </div>
          </div>
          {poster && (
            <div className={styles.poster}>
              <Media
                resource={poster}
                htmlElement={null}
                priority
                size="(max-width: 1220px) 100vw, 1180px"
              />
            </div>
          )}
        </div>
      </header>

      <section className="section">
        <div className="container-wide">
          <div className={styles.main}>
            {content && <RichText className={styles.content} data={content} enableGutter={false} />}

            {form && !registrationClosed && (
              <section className={styles.register} aria-labelledby="register-heading">
                <h2 id="register-heading">Register</h2>
                <p>Fill in the form to reserve your seat. Registration closes when the event starts.</p>
                <FormBlock form={form as never} enableIntro={false} />
              </section>
            )}
            {form && registrationClosed && !isPast && (
              <p className={styles.notice}>Registration has closed: the event has started.</p>
            )}
          </div>
        </div>
      </section>

      {next && (
        <Link className={styles.next} href={`/events/${next.slug}`} data-header-tone="dark">
          {typeof next.bannerImage === 'object' && next.bannerImage && (
            <div className={styles.tint} aria-hidden="true">
              <Media resource={next.bannerImage} htmlElement={null} alt="" fill size="64px" />
            </div>
          )}
          <div className="container-wide">
            <div>
              <p>Next event</p>
              <h2>{next.title}</h2>
              <p>{next.summary}</p>
            </div>
            {typeof next.bannerImage === 'object' && next.bannerImage && (
              <div className={styles.nextPoster}>
                <Media
                  resource={next.bannerImage}
                  htmlElement={null}
                  alt=""
                  fill
                  size="(max-width: 900px) 100vw, 420px"
                />
              </div>
            )}
          </div>
        </Link>
      )}
    </article>
  )
}
