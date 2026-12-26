'use client'

import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import React, { useRef, useState } from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'

export type Photo = { image: MediaType; caption: string; group?: string }

// Photos at their own shape in columns, with filter chips when they come from several groups.
// A native dialog shows one large; it traps focus and closes with Escape.
export function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [group, setGroup] = useState('All')
  const [index, setIndex] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const groups = [...new Set(photos.flatMap((photo) => photo.group ?? []))]
  const shown = photos.filter((photo) => group === 'All' || photo.group === group)
  const current = index === null ? null : shown[index]
  const move = (step: number) =>
    setIndex((i) => (i === null ? i : (i + step + shown.length) % shown.length))

  return (
    <>
      {groups.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter photos">
          {['All', ...groups].map((name) => (
            <button
              type="button"
              className="l-chip l-filter gap-1.5"
              aria-pressed={group === name}
              onClick={() => setGroup(name)}
              key={name}
            >
              {name}{' '}
              <span className="text-mute">
                {name === 'All'
                  ? photos.length
                  : photos.filter((photo) => photo.group === name).length}
              </span>
            </button>
          ))}
        </div>
      )}
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {shown.map(({ image, caption }, i) => (
          <li className="mb-4 break-inside-avoid" key={image.id}>
            <button
              type="button"
              className="group block w-full cursor-zoom-in text-left"
              aria-label={`Open photo: ${caption}`}
              onClick={() => {
                setIndex(i)
                dialog.current?.showModal()
              }}
            >
              <span className="l-media block rounded-(--l-radius)">
                <Media
                  resource={image}
                  htmlElement={null}
                  alt=""
                  size="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  imgClassName="l-zoom-img h-auto w-full"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="l-menu l-on-ink"
        aria-label="Photo viewer"
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1)
          if (event.key === 'ArrowLeft') move(-1)
        }}
      >
        {current && (
          <div className="l-shell flex h-full flex-col py-4">
            <div className="flex items-center justify-between">
              <span className="l-meta">
                {(index ?? 0) + 1} / {shown.length}
              </span>
              <button
                type="button"
                className="l-menu-close"
                aria-label="Close photo"
                onClick={() => dialog.current?.close()}
              >
                <X className="size-7" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <div className="relative my-4 min-h-0 flex-1">
              <Media
                resource={current.image}
                htmlElement={null}
                alt={current.caption}
                fill
                size="100vw"
                imgClassName="object-contain"
                key={current.image.id}
              />
            </div>
            <div className="flex items-center justify-between gap-6 pb-2">
              <p aria-live="polite">{current.caption}</p>
              {shown.length > 1 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="l-arrow-circle"
                    aria-label="Previous photo"
                    onClick={() => move(-1)}
                  >
                    <ArrowLeft className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="l-arrow-circle"
                    aria-label="Next photo"
                    onClick={() => move(1)}
                  >
                    <ArrowRight className="size-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
