import React, { cache, type CSSProperties, ViewTransition } from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import configPromise from '@payload-config'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { getPayload } from 'payload'

import type { Event } from '@/payload-types'

import { FormBlock } from '@/blocks/Form/Component'
import { eventTypeLabels } from '@/components/EventCard'
import { formatEventDate, isDateOnly, schemaDate } from '@/components/EventCard/eventDate'
import { PhotoGrid } from '@/components/lucenta/PhotoGrid'
import { Poster } from '@/components/lucenta/WorkCard'
import { LinkButton, Roll } from '@/components/lucenta/ui'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { getGoogleCalendarUrl } from '@/utilities/calendar'
import { eventEnd, hasEventStarted, isEventOver } from '@/utilities/eventStatus'
import { getImageURL } from '@/utilities/generateMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { posterColor } from '@/utilities/posterColor'
import { cn } from '@/utilities/ui'
import { getServerSideURL } from '@/utilities/getURL'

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

  const {
    title,
    bannerImage,
    eventType,
    startDate,
    endDate,
    locationType,
    venue,
    summary,
    content,
    registrationForm,
  } = event
  const next = await findNextEvent(event)
  const [tint, nextTint] = await Promise.all([
    posterColor(bannerImage),
    posterColor(next?.bannerImage),
  ])
  const photos = (event.photos ?? []).flatMap((image) =>
    typeof image === 'object' ? [{ image, caption: image.alt || title }] : [],
  )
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

  const facts: { label: string; value: string; dateTime?: string }[] = [
    { label: endDate ? 'Starts' : 'Date', value: formatEventDate(startDate), dateTime: startDate },
    ...(endDate ? [{ label: 'Ends', value: formatEventDate(endDate), dateTime: endDate }] : []),
    ...(venue ? [{ label: 'Venue', value: venue }] : []),
    ...(locationType ? [{ label: 'Format', value: locationLabels[locationType] }] : []),
  ]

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

      <header
        className={cn('l-on-tint l-case-head', `l-ink-${tint.ink}`)}
        style={{ '--tint': tint.color } as CSSProperties}
        data-header-tone={tint.ink === 'light' ? 'dark' : 'light'}
      >
        <div className="l-shell pt-[calc(var(--header-h)+clamp(2rem,5vw,4.5rem))]">
          <Link href="/events" className="l-rise inline-flex items-center gap-2 font-medium">
            <ArrowLeft className="size-4" aria-hidden="true" />
            <Roll text="All events" />
          </Link>
          <ul className="l-rise mt-[clamp(2rem,4vw,3rem)] flex flex-wrap gap-2">
            <li className="l-chip l-chip-sm">{eventTypeLabels[eventType] ?? eventType}</li>
            {isPast && <li className="l-chip l-chip-sm">Past event</li>}
          </ul>
          <h1 className="l-display l-case-title mt-[clamp(1.75rem,3vw,2.75rem)]">
            <span className="l-mask-line">
              <span>{title}</span>
            </span>
          </h1>
          <div className="l-rise mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-10 lg:grid-cols-12">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:col-span-6">
              {facts.map(({ label, value, dateTime }) => (
                <div key={label}>
                  <dt className="l-meta">{label}</dt>
                  <dd className="mt-1 font-medium">
                    {dateTime ? <time dateTime={dateTime}>{value}</time> : value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="lg:col-span-6">
              <p className="l-lead">{summary}</p>
              {!isPast && (
                <LinkButton
                  href={googleCalendarUrl}
                  label="Add to Google Calendar"
                  ghost
                  newTab
                  className="mt-8"
                />
              )}
            </div>
          </div>
        </div>
      </header>

      {poster && (
        <div className="l-case-cover" style={{ '--tint': tint.color } as CSSProperties}>
          <ViewTransition name={`poster-${event.id}`} share="poster" default="none">
            <div
              className="l-media l-cover-frame"
              style={{ aspectRatio: `${poster.width ?? 4} / ${poster.height ?? 3}` }}
            >
              <Media
                resource={poster}
                htmlElement={null}
                fill
                priority
                size="(max-width: 1220px) 100vw, 1180px"
              />
            </div>
          </ViewTransition>
        </div>
      )}

      {(content || form) && (
        <section className="l-shell l-section" aria-label="About the event">
          <div className="mx-auto max-w-[44rem]">
            {content && (
              <RichText
                className="l-prose l-case-prose"
                data={content}
                enableGutter={false}
                enableProse={false}
              />
            )}
            {form && !registrationClosed && (
              <section
                className="mt-16 border-t border-line pt-8"
                aria-labelledby="register-heading"
              >
                <h2 id="register-heading" className="l-display l-display-md">
                  Register
                </h2>
                <p className="mt-4 mb-8 text-mute">
                  Fill in the form to reserve your seat. Registration closes when the event starts.
                </p>
                <FormBlock form={form as never} enableIntro={false} />
              </section>
            )}
            {form && registrationClosed && !isPast && (
              <p className="mt-12 border-t border-line pt-6 text-mute">
                Registration has closed: the event has started.
              </p>
            )}
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section className="l-shell pb-[clamp(5rem,10vw,10rem)]" aria-labelledby="event-photos">
          <h2 id="event-photos" className="l-display l-display-lg mb-10">
            Photos
          </h2>
          <PhotoGrid photos={photos} />
        </section>
      )}

      {next && (
        <Link
          href={`/events/${next.slug}`}
          className={cn('l-on-tint l-next group block', `l-ink-${nextTint.ink}`)}
          style={{ '--tint': nextTint.color } as CSSProperties}
          data-header-tone={nextTint.ink === 'light' ? 'dark' : 'light'}
        >
          <div className="l-shell grid items-end gap-10 py-[clamp(4rem,9vw,9rem)] lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-medium">
                Next event
                <ArrowRight className="size-4" aria-hidden="true" />
              </p>
              <p className="l-display l-display-xxl mt-6">{next.title}</p>
              <p className="l-subhead mt-4 text-[clamp(1.2rem,0.9rem+1.2vw,2rem)]">
                {next.summary}
              </p>
            </div>
            {typeof next.bannerImage === 'object' && next.bannerImage && (
              <ViewTransition name={`poster-${next.id}`} share="poster" default="none">
                <div className="l-media l-next-media l-poster-whole lg:col-span-5">
                  <Poster poster={next.bannerImage} size="(max-width: 1024px) 100vw, 40vw" />
                </div>
              </ViewTransition>
            )}
          </div>
        </Link>
      )}
    </article>
  )
}
