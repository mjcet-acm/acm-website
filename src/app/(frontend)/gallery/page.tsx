import React from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { type Photo, PhotoGrid } from '@/components/lucenta/PhotoGrid'
import { Showcase } from '@/components/lucenta/Showcase'
import { PageHero } from '@/components/PageHero'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import { queryPageBySlug } from '@/utilities/queryPageBySlug'

export const dynamic = 'force-dynamic'

const fallbackMeta: Metadata = {
  title: 'Gallery | MJCET ACM Student Chapter',
  description: 'Photos and event posters from the MJCET ACM Student Chapter.',
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await queryPageBySlug({ slug: 'gallery' })
  return page?.meta?.title ? generateMeta({ doc: page }) : fallbackMeta
}

// Event photos first, then images ticked "Show on the Gallery page", then the event posters.
async function findPhotos(): Promise<Photo[]> {
  if (!process.env.DATABASE_URL) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const [events, chapter] = await Promise.all([
      payload.find({
        collection: 'events',
        depth: 1,
        draft: false,
        overrideAccess: false,
        pagination: false,
        sort: '-startDate',
        where: { _status: { equals: 'published' } },
        select: { title: true, photos: true, bannerImage: true },
      }),
      payload.find({
        collection: 'media',
        depth: 0,
        overrideAccess: false,
        pagination: false,
        sort: 'filename',
        where: { showInGallery: { equals: true }, mimeType: { contains: 'image' } },
      }),
    ])
    const all: Photo[] = [
      ...events.docs.flatMap(({ title, photos }) =>
        (photos ?? []).flatMap((image) =>
          typeof image === 'object'
            ? [{ image, caption: image.alt ? `${title}: ${image.alt}` : title, group: 'Events' }]
            : [],
        ),
      ),
      ...chapter.docs.map((image) => ({
        image,
        caption: image.alt || 'Chapter photo',
        group: 'Chapter life',
      })),
      ...events.docs.flatMap(({ title, bannerImage }) =>
        bannerImage && typeof bannerImage === 'object'
          ? [{ image: bannerImage, caption: `Poster for ${title}`, group: 'Posters' }]
          : [],
      ),
    ]
    // An image used in two places shows once.
    const seen = new Set<number>()
    return all.filter(({ image }) => !seen.has(image.id) && seen.add(image.id))
  } catch (error) {
    console.warn('[GalleryPage] Failed to fetch photos:', error)
    return []
  }
}

export default async function GalleryPage() {
  const [{ isEnabled: draft }, page, photos] = await Promise.all([
    draftMode(),
    queryPageBySlug({ slug: 'gallery' }),
    findPhotos(),
  ])
  const wide = photos
    .filter(({ image, group }) => group !== 'Posters' && (image.width ?? 0) > (image.height ?? 0))
    .map(({ image }) => image)

  return (
    <article>
      {draft && <LivePreviewListener />}
      {page?.hero && page.hero.type !== 'none' ? (
        <RenderHero {...page.hero} />
      ) : (
        <PageHero title="Gallery" description={fallbackMeta.description} />
      )}
      <div className="mt-[clamp(3rem,6vw,6rem)]">
        <Showcase photos={wide.slice(0, 5)} />
      </div>
      <section className="l-shell l-section" aria-label="Photos">
        {photos.length > 0 ? (
          <PhotoGrid photos={photos} />
        ) : (
          <p className="l-lead">Photos are on their way.</p>
        )}
      </section>
      {page?.layout && <RenderBlocks blocks={page.layout} />}
    </article>
  )
}
