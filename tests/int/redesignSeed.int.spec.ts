// @vitest-environment node
import { createLocalReq, getPayload, initTransaction, killTransaction } from 'payload'
import type { Payload, PayloadRequest } from 'payload'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { pastEvents } from '@/content/events'
import { people } from '@/content/people'
import { seedGallery } from '@/content/seedGallery'
import { seedRedesign } from '@/content/seedRedesign'
import { up as chapterPages } from '@/migrations/20261203_180000_chapter_pages'
import config from '@/payload.config'

// Each test rebuilds a starting database inside a transaction that is rolled back afterwards.
// Only the seed images are committed, and later runs reuse them.
let payload: Payload
let req: PayloadRequest
const context = { disableRevalidate: true }
const slugs = ['about', 'contact', 'events', 'home', 'initiatives', 'team']

const emptyDatabase = async () => {
  for (const collection of ['pages', 'team', 'events', 'forms'] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, req, context })
  }
  await payload.updateGlobal({ slug: 'header', data: { navItems: [] }, req, context })
  await payload.updateGlobal({
    slug: 'footer',
    data: { address: null, email: null, socialLinks: [] },
    req,
    context,
  })
}
const previousMigration = () => chapterPages({ payload, req } as Parameters<typeof chapterPages>[0])
const seed = () => seedRedesign({ payload, req })

const page = async (slug: string) =>
  (await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, depth: 0, req }))
    .docs[0]
const count = async (collection: 'pages' | 'team' | 'events') =>
  (await payload.count({ collection, req })).totalDocs

describe('redesign content migration', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  beforeEach(async () => {
    req = await createLocalReq({ context }, payload)
    await initTransaction(req)
    await emptyDatabase()
  })

  afterEach(async () => {
    await killTransaction(req)
  })

  it('seeds an empty database', async () => {
    await seed()

    expect(await count('pages')).toBe(slugs.length)
    expect((await page('home')).hero.type).toBe('home')
    expect(await count('team')).toBe(people.length)
    expect(await count('events')).toBe(pastEvents.length)
    const header = await payload.findGlobal({ slug: 'header', req })
    expect(header.navItems).toHaveLength(5)

    for (const slug of slugs) {
      const seeded = await page(slug)
      expect(JSON.stringify(seeded.meta)).not.toMatch(/name|here|replace/i)
      expect(JSON.stringify(seeded)).not.toMatch(
        /(Sponsor|Speaker|Person|Initiative) name|Add a (quote|short)/,
      )
    }
  }, 120_000)

  it('adds the gallery and questions once, and leaves unpublished edits alone', async () => {
    await seed()
    await seedGallery({ payload, req })
    await seedGallery({ payload, req })

    expect(await count('pages')).toBe(slugs.length + 1)
    const contact = await page('contact')
    expect(contact.layout.filter(({ blockType }) => blockType === 'faq')).toHaveLength(1)
    const header = await payload.findGlobal({ slug: 'header', req })
    expect(header.navItems?.map(({ link }) => link.url)).toEqual([
      '/about',
      '/events',
      '/team',
      '/gallery',
      '/initiatives',
      '/contact',
    ])

    const layout = contact.layout.filter(({ blockType }) => blockType !== 'faq')
    await payload.update({ collection: 'pages', id: contact.id, data: { layout }, req, context })
    await payload.update({
      collection: 'pages',
      id: contact.id,
      data: { title: 'Unfinished' },
      draft: true,
      req,
      context,
    })
    await seedGallery({ payload, req })
    expect((await page('contact')).title).toBe('Contact')
    expect((await page('contact')).layout.some(({ blockType }) => blockType === 'faq')).toBe(false)
  }, 120_000)

  it('replaces the untouched pages of the previous version', async () => {
    await previousMigration()
    await seed()

    expect((await page('home')).hero.type).toBe('home')
    expect(JSON.stringify(await page('home'))).not.toContain('hundreds of passionate')
    expect((await page('contact')).layout.map((b) => b.blockType)).toContain('community')
  }, 120_000)

  it('keeps what officers have changed', async () => {
    await previousMigration()
    const home = await page('home')
    const contact = await page('contact')
    await payload.update({
      collection: 'pages',
      id: home.id,
      data: { title: 'Our home' },
      req,
      context,
    })
    // An unpublished draft is an edit too.
    await payload.update({
      collection: 'pages',
      id: contact.id,
      data: { title: 'Reach us' },
      draft: true,
      req,
      context,
    })
    await payload.create({
      collection: 'team',
      data: { name: 'Draft only', role: 'Member', tier: 'teamMember' },
      draft: true,
      req,
      context,
    })
    const footer = { email: 'officer@example.org' }
    await payload.updateGlobal({ slug: 'footer', data: footer, req, context })

    await seed()

    expect((await page('home')).hero.type).toBe('lowImpact')
    expect((await page('contact')).layout).toHaveLength(2)
    expect(await count('team')).toBe(1)
    expect(await payload.findGlobal({ slug: 'footer', req })).toMatchObject(footer)
  }, 120_000)

  it('still seeds the content when images fail', async () => {
    const find = payload.find.bind(payload)
    const spy = vi.spyOn(payload, 'find').mockImplementation(((args: Parameters<typeof find>[0]) => {
      if (args.collection === 'media') throw new Error('broken image')
      return find(args)
    }) as typeof payload.find)
    try {
      await seed()
    } finally {
      spy.mockRestore()
    }

    expect(await count('pages')).toBe(slugs.length)
    expect(await count('team')).toBe(people.length)
    // A poster is required, so events wait for an officer.
    expect(await count('events')).toBe(0)
  }, 120_000)

  it('changes nothing when run again', async () => {
    await seed()
    const home = await page('home')
    await seed()

    expect((await page('home')).updatedAt).toBe(home.updatedAt)
    expect(await count('pages')).toBe(slugs.length)
    expect(await count('team')).toBe(people.length)
  }, 120_000)
})
