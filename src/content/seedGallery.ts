import type { MigrateUpArgs } from '@payloadcms/db-postgres'

import type { Page } from '@/payload-types'

import { heading, paragraph, richText } from './lexical'

const context = { disableRevalidate: true }

const chapterPhotos = [
  'chapter-award',
  'chapter-hello-world',
  ...[1, 2, 3, 4, 5, 6].map((n) => `chapter-ethnic-${n}`),
].map((name) => `${name}.webp`)

// "Who can join" was confirmed by the chapter on 2026-12-26; the rest is already on the site.
const faq = {
  blockType: 'faq' as const,
  heading: 'Good to know',
  items: [
    {
      question: 'Who can join the chapter?',
      answer: 'Any MJCET student, from any branch and any year.',
    },
    {
      question: 'What does the chapter do?',
      answer:
        'We run workshops, contests, talks and projects, including ACM Garage and Hello World for first-year students.',
    },
    {
      question: 'How do I hear about events?',
      answer: 'New events appear on the Events page and on our Instagram, @mjcet_acm.',
    },
    {
      question: 'How do I get in touch?',
      answer: 'Use the form on this page or write to acm@mjcollege.ac.in.',
    },
  ],
}

// Adds the gallery and the questions to a site that is already set up. Like the redesign seed, it
// leaves anything an officer has changed alone.
export async function seedGallery({ payload, req }: Pick<MigrateUpArgs, 'payload' | 'req'>) {
  const base = { req, context }
  await payload.update({
    collection: 'media',
    where: { filename: { in: chapterPhotos } },
    data: { showInGallery: true },
    ...base,
  })

  const find = async (slug: string, draft: boolean): Promise<Page | undefined> =>
    (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
        draft,
        req,
      })
    ).docs[0]

  if (!(await find('gallery', false)) && !(await find('gallery', true))) {
    const intro = 'Photos and event posters from the chapter.'
    await payload.create({
      collection: 'pages',
      data: {
        slug: 'gallery',
        title: 'Gallery',
        _status: 'published',
        hero: { type: 'lowImpact', richText: richText(heading('Gallery', 'h1'), paragraph(intro)) },
        // A page needs one block; an empty Content block renders nothing.
        layout: [{ blockType: 'content', columns: [] }],
        meta: { title: 'Gallery | MJCET ACM Student Chapter', description: intro },
      },
      ...base,
    })
  }

  // With unpublished changes waiting, saving would publish them, so that page is left alone.
  const contact = await find('contact', true)
  if (
    contact?._status === 'published' &&
    !contact.layout.some(({ blockType }) => blockType === 'faq')
  ) {
    await payload.update({
      collection: 'pages',
      id: contact.id,
      data: { layout: [...contact.layout, faq] },
      ...base,
    })
  }

  const { navItems } = await payload.findGlobal({ slug: 'header', depth: 0, req })
  const team = navItems?.findIndex(({ link }) => link.url === '/team') ?? -1
  // The menu holds six items; a full or rearranged one is the officers' own.
  if (
    navItems &&
    team >= 0 &&
    navItems.length < 6 &&
    !navItems.some(({ link }) => link.url === '/gallery')
  ) {
    await payload.updateGlobal({
      slug: 'header',
      data: {
        navItems: [
          ...navItems.slice(0, team + 1),
          { link: { type: 'custom', label: 'Gallery', url: '/gallery' } },
          ...navItems.slice(team + 1),
        ],
      },
      ...base,
    })
  }
}
