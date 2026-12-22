import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { readFile } from 'fs/promises'
import path from 'path'
import { createLocalReq } from 'payload'

import type { Page } from '@/payload-types'

import { footerFallback } from '../Footer/fallback'
import { contactForm, contactPage } from './contact'
import { pastEvents } from './events'
import { homePage } from './home'
import { heading, paragraph, richText } from './lexical'
import { people } from './people'
import { type Photos, redesignPages } from './redesignPages'

// Everything here only fills gaps: it never overwrites something an officer has changed.
const context = { disableRevalidate: true }

// Under `public/` because that is what the release script already copies to the server.
const imageDir = () => path.resolve(/* turbopackIgnore: true */ process.cwd(), 'public/seed')

const headerNav = [
  ['About', '/about'],
  ['Events', '/events'],
  ['Team', '/team'],
  ['Initiatives', '/initiatives'],
  ['Contact', '/contact'],
] as const

const ignored = new Set(['id', 'createdAt', 'updatedAt', 'publishedAt', 'generateSlug'])

// Reduces a document to what an officer could have typed: no ids, timestamps, empty values or
// the defaults the database fills in.
function essence(value: unknown): unknown {
  if (Array.isArray(value)) {
    const items = value.map(essence)
    return items.length ? items : undefined
  }
  if (value && typeof value === 'object') {
    const source = value as Record<string, unknown>
    const entries = Object.keys(source)
      .sort()
      .flatMap((key) => {
        if (ignored.has(key)) return []
        if (key === 'link' && 'enableLink' in source && !source.enableLink) return []
        if (key === 'appearance' && source[key] === 'default') return []
        const item = essence(source[key])
        return item === undefined ? [] : [[key, item]]
      })
    return entries.length ? Object.fromEntries(entries) : undefined
  }
  return value === null || value === false || value === '' ? undefined : value
}

const compared = ['title', 'slug', '_status', 'hero', 'layout', 'meta'] as const

export function isUntouched(doc: object, seed: object): boolean {
  const pick = (source: object) =>
    JSON.stringify(
      essence(
        Object.fromEntries(compared.map((key) => [key, (source as Record<string, unknown>)[key]])),
      ),
    )
  return pick(doc) === pick(seed)
}

export async function seedRedesign({ payload, req }: Pick<MigrateUpArgs, 'payload' | 'req'>) {
  const base = { req, context }

  const findPage = async (slug: string) => {
    // A renamed slug may exist only in a draft, or only in the published row, so look at both.
    for (const draft of [false, true]) {
      const { docs } = await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
        draft,
        req,
      })
      if (docs[0]) return docs[0]
    }
  }

  const forms = await payload.find({
    collection: 'forms',
    where: { title: { equals: contactForm.title } },
    limit: 1,
    depth: 0,
    req,
  })
  // Only a missing contact page needs a new form; an officer may have replaced ours.
  let formId = forms.docs[0]?.id
  if (!formId && !(await findPage('contact'))) {
    formId = (await payload.create({ collection: 'forms', data: contactForm, ...base })).id
  }

  // Without the form, an existing contact page is not the original any more and is left alone.
  const originals: Record<string, object> = {
    home: homePage,
    ...(formId && { contact: contactPage(formId) }),
  }
  const todo: { slug: string; id?: number }[] = []
  for (const { slug } of redesignPages({}, formId ?? 0)) {
    const existing = await findPage(slug!)
    if (!existing) {
      todo.push({ slug: slug! })
      continue
    }
    const original = originals[slug!]
    if (!original) continue
    const versions: Page[] = []
    for (const draft of [false, true]) {
      versions.push(
        await payload.findByID({ collection: 'pages', id: existing.id, depth: 0, draft, req }),
      )
    }
    if (versions.every((version) => isUntouched(version, original))) {
      todo.push({ slug: slug!, id: existing.id })
    }
  }

  const seedTeam = (await payload.count({ collection: 'team', req })).totalDocs === 0
  const seedEvents = (await payload.count({ collection: 'events', req })).totalDocs === 0

  // Each image gets its own transaction: a failed one is skipped without rolling back the rest,
  // and finished ones are reused if start-up is interrupted.
  const uploaded = new Map<string, number | undefined>()
  const image = async (name: string, alt: string) => {
    if (uploaded.has(name)) return uploaded.get(name)
    const filename = `${name}.webp`
    let id: number | undefined
    try {
      const imageReq = await createLocalReq({ context }, payload)
      const found = await payload.find({
        collection: 'media',
        where: { filename: { equals: filename } },
        limit: 1,
        depth: 0,
        req: imageReq,
      })
      id = found.docs[0]?.id
      if (!id) {
        const data = await readFile(path.join(imageDir(), filename))
        const created = await payload.create({
          collection: 'media',
          data: { alt },
          file: { data, name: filename, mimetype: 'image/webp', size: data.length },
          req: imageReq,
          context,
        })
        id = created.id
      }
    } catch (error) {
      payload.logger.error({ err: error, msg: `Seed image ${filename} skipped` })
    }
    uploaded.set(name, id)
    return id
  }

  if (todo.length) {
    const photos: Photos = {}
    for (const [name, alt] of pagePhotos) photos[name] = await image(name, alt)
    // formId is only unset when the contact page exists and is not in `todo`.
    for (const page of redesignPages(photos, formId ?? 0)) {
      const target = todo.find(({ slug }) => slug === page.slug)
      if (!target) continue
      if (target.id) {
        await payload.update({ collection: 'pages', id: target.id, data: page, ...base })
      } else {
        await payload.create({ collection: 'pages', data: page, ...base })
      }
    }
  }

  if (seedTeam) {
    for (const { photo, ...person } of people) {
      await payload.create({
        collection: 'team',
        data: {
          ...person,
          photo: photo ? await image(photo, `Portrait of ${person.name}`) : undefined,
          _status: 'published',
        },
        ...base,
      })
    }
  }

  if (seedEvents) {
    for (const { date, details, ...event } of pastEvents) {
      const bannerImage = await image(`event-${event.slug}`, `Poster for ${event.title}`)
      // The poster is required, so an event whose image failed is left for an officer to add.
      if (!bannerImage) continue
      await payload.create({
        collection: 'events',
        data: {
          ...event,
          generateSlug: false,
          locationType: 'in-person',
          startDate: new Date(`${date}T00:00:00+05:30`).toISOString(),
          bannerImage,
          content: richText(heading('About the event', 'h2'), ...details.map((d) => paragraph(d))),
          _status: 'published',
        },
        ...base,
      })
    }
  }

  const header = await payload.findGlobal({ slug: 'header', depth: 0, req })
  if (!header.navItems?.length) {
    await payload.updateGlobal({
      slug: 'header',
      data: {
        navItems: headerNav.map(([label, url]) => ({
          link: { type: 'custom' as const, label, url },
          highlight: url === '/contact',
        })),
      },
      ...base,
    })
  }

  const footer = await payload.findGlobal({ slug: 'footer', depth: 0, req })
  const missing = {
    ...(!footer.address && { address: footerFallback.address }),
    ...(!footer.email && { email: footerFallback.email }),
    ...(!footer.socialLinks?.length && { socialLinks: footerFallback.socialLinks }),
  }
  if (Object.keys(missing).length) {
    await payload.updateGlobal({ slug: 'footer', data: missing, ...base })
  }
}

const pagePhotos: [string, string][] = [
  ['chapter-ethnic-1', 'Chapter members in festive dress, gathered on a campus lawn'],
  ['chapter-ethnic-2', 'Chapter members standing together in a garden, holding roses'],
  ['chapter-ethnic-3', 'A student in festive dress being offered a bunch of red roses'],
  ['chapter-ethnic-4', 'A student in a maroon kurta holding out a rose'],
  ['chapter-ethnic-5', 'A group of students in festive dress under tall trees'],
  ['chapter-ethnic-6', 'Chapter members with roses, one speaking into a microphone'],
  ['chapter-hello-world', 'A presenter pointing at a slide during a chapter session'],
  ['chapter-award', 'Students presenting a memento in a seminar hall'],
  ['event-huntopia', 'Poster for Huntopia'],
  ['event-designverse', 'Poster for DesignVerse'],
  ['event-ai-unlocked', 'Poster for AI Unlocked'],
  ['event-hello-world-4', 'Poster for Hello World 4.0'],
]
