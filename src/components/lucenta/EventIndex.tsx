'use client'

import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React, { type CSSProperties, useState } from 'react'

import type { Media as MediaType } from '@/payload-types'
import type { PosterColor } from '@/utilities/posterColor'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

export type IndexEvent = PosterColor & {
  id: number
  slug: string
  title: string
  summary: string
  type: string
  date: string
  year: string
  status: string | null
  poster: MediaType | null
}

export function Poster({ poster, size }: { poster: MediaType; size: string }) {
  return (
    <>
      <Media resource={poster} htmlElement={null} alt="" fill size="64px" />
      <Media
        resource={poster}
        htmlElement={null}
        alt=""
        fill
        size={size}
        imgClassName="l-zoom-img"
      />
    </>
  )
}

// Lucenta's work index: filter chips, then a grid of cards or a list whose rows flood with colour.
export function EventIndex({ events }: { events: IndexEvent[] }) {
  const [type, setType] = useState('All')
  const [view, setView] = useState('Grid')
  const types = [...new Set(events.map((event) => event.type))]
  const shown = events.filter((event) => type === 'All' || event.type === type)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {['All', ...types].map((name) => (
            <button
              type="button"
              className="l-chip l-filter gap-1.5"
              aria-pressed={type === name}
              onClick={() => setType(name)}
              key={name}
            >
              {name}{' '}
              <span className="text-mute">
                {name === 'All' ? events.length : events.filter((e) => e.type === name).length}
              </span>
            </button>
          ))}
        </div>
        <div
          className="flex gap-1 rounded-full p-1 shadow-[inset_0_0_0_1px_var(--line-strong)]"
          role="group"
          aria-label="Layout"
        >
          {['Grid', 'List'].map((name) => (
            <button
              type="button"
              className="l-view-toggle"
              aria-pressed={view === name}
              onClick={() => setView(name)}
              key={name}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'event' : 'events'}
      </p>

      <div className="l-work-grid mt-10" hidden={view !== 'Grid'}>
        {shown.map((event) => (
          <article
            className="l-work-card group"
            style={{ '--tint': event.color } as CSSProperties}
            key={event.id}
          >
            <Link href={`/events/${event.slug}`} className="block">
              <div className="l-media l-card-media l-poster-whole">
                {event.poster && (
                  <Poster poster={event.poster} size="(max-width: 760px) 95vw, 90vw" />
                )}
              </div>
              <div className="mt-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <div>
                  <h3 className="l-display l-display-md l-card-title">
                    <span className="l-card-dot" aria-hidden="true" />
                    {event.title}
                  </h3>
                  <p className="l-subhead mt-1.5 text-lg text-ink-2">{event.summary}</p>
                </div>
                <p className="l-meta pt-1">
                  {event.status && `${event.status} · `}
                  {event.type} · {event.date}
                </p>
              </div>
            </Link>
          </article>
        ))}
      </div>

      <div className="relative mt-10" data-follow hidden={view !== 'List'}>
        <ul className="border-t border-line">
          {shown.map((event) => (
            <li
              className={cn('l-work-row', event.ink === 'light' ? 'l-row-light' : 'l-row-dark')}
              style={{ '--tint': event.color } as CSSProperties}
              key={event.id}
            >
              <Link
                href={`/events/${event.slug}`}
                className="l-work-row-link"
                data-follow-key={event.id}
              >
                <span className="l-meta">{event.year}</span>
                <span className="l-display l-display-md">{event.title}</span>
                <span className="l-subhead hidden text-lg md:block">{event.summary}</span>
                <span className="l-meta hidden lg:block">{event.type}</span>
                <ArrowUpRight className="size-6 justify-self-end" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="l-follow-float" data-follow-float aria-hidden="true">
          {events.map(
            (event) =>
              event.poster && (
                <span data-follow-image={event.id} key={event.id}>
                  <Media resource={event.poster} htmlElement={null} alt="" fill size="24rem" />
                </span>
              ),
          )}
        </div>
      </div>
    </>
  )
}
