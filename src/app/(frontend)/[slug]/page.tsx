import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Figures } from '@/components/lucenta/Figures'
import { Manifesto } from '@/components/lucenta/Manifesto'
import { NextEvent } from '@/components/lucenta/NextEvent'
import { HomePhotos } from '@/heros/Home/HomePhotos'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import { queryPageBySlug } from '@/utilities/queryPageBySlug'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'

export async function generateStaticParams() {
  if (!process.env.DATABASE_URL) {
    return []
  }

  try {
    const payload = await getPayload({ config: configPromise })
    const pages = await payload.find({
      collection: 'pages',
      draft: false,
      limit: 1000,
      overrideAccess: false,
      pagination: false,
      select: {
        slug: true,
      },
    })

    const params = pages.docs
      ?.filter((doc) => {
        // These slugs only hold the editable heading of their own route.
        return !['home', 'events', 'team', 'gallery'].includes(doc.slug ?? '')
      })
      .map(({ slug }) => {
        return { slug }
      })

    return params || []
  } catch {
    return []
  }
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug
  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page
  const formAt = layout.findIndex(({ blockType }) => blockType === 'formBlock')

  return (
    <article className={hero?.type === 'none' ? 'pt-28' : undefined}>
      <PageClient />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      {hero?.type === 'home' ? (
        <>
          <NextEvent />
          <RenderBlocks blocks={layout.slice(0, 1)} />
          <HomePhotos photos={hero.letterPhotos} />
          <Manifesto />
          <Figures />
          <RenderBlocks blocks={layout.slice(1)} stackEvents />
        </>
      ) : formAt > 0 && layout[formAt - 1].blockType === 'content' ? (
        // Lucenta's contact page: the form, with the block before it as the aside.
        <>
          <RenderBlocks blocks={layout.slice(0, formAt - 1)} />
          <div className="l-shell l-contact grid gap-[clamp(3rem,6vw,6rem)] lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RenderBlocks blocks={layout.slice(formAt, formAt + 1)} />
            </div>
            <aside className="lg:col-span-5">
              <RenderBlocks blocks={layout.slice(formAt - 1, formAt)} />
            </aside>
          </div>
          <RenderBlocks blocks={layout.slice(formAt + 1)} />
        </>
      ) : (
        <RenderBlocks blocks={layout} />
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  return generateMeta({ doc: page })
}
