// @vitest-environment node
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// The redesign migration adds enum values; they must be usable once migrations have run.
let payload: Payload
const cleanup: Array<() => Promise<unknown>> = []

describe('redesign schema', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  afterAll(async () => {
    for (const undo of cleanup) await undo().catch(() => undefined)
  })

  it('stores a faculty member with an academic position', async () => {
    const doc = await payload.create({
      collection: 'team',
      data: { name: 'Int Test Faculty', role: 'Faculty Coordinator', tier: 'faculty', position: 'Professor' },
      draft: true,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    cleanup.push(() =>
      payload.delete({ collection: 'team', id: doc.id, overrideAccess: true, context: { disableRevalidate: true } }),
    )
    expect(doc.tier).toBe('faculty')
  })

  it('stores a page with the home hero and the new blocks', async () => {
    const doc = await payload.create({
      collection: 'pages',
      data: {
        title: 'Int test redesign',
        slug: `int-test-redesign-${Date.now()}`,
        hero: { type: 'home' },
        layout: [
          { blockType: 'thesis', segments: [{ text: 'A sentence', discs: [{ name: 'Disc' }] }] },
          { blockType: 'eventStrip', heading: 'Events', show: 'upcoming' },
          { blockType: 'speakers', heading: 'Speakers', speakers: [{ name: 'Name', year: '2024' }] },
          { blockType: 'history', heading: 'History', timeline: [{ date: '2014', title: 'Start' }] },
          { blockType: 'content', appearance: 'cards', columns: [] },
        ],
      },
      draft: true,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    cleanup.push(() =>
      payload.delete({ collection: 'pages', id: doc.id, overrideAccess: true, context: { disableRevalidate: true } }),
    )
    expect(doc.hero.type).toBe('home')
    expect(doc.layout.map((b) => b.blockType)).toEqual([
      'thesis',
      'eventStrip',
      'speakers',
      'history',
      'content',
    ])
  })
})
