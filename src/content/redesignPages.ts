import type { Page } from '@/payload-types'
import type { RequiredDataFromCollectionSlug } from 'payload'

import { CHAPTER_EMAIL } from './contact'
import { bold, heading, inline, linkTo, paragraph, plain, richText } from './lexical'

// First version of the redesigned pages. After seeding, officers edit them in Admin > Pages.
// Names, guests and quotes come from the chapter's own posters and event records.

type PageData = RequiredDataFromCollectionSlug<'pages'>
type Id = number | undefined

export type Photos = Partial<Record<string, number>>

const link = (label: string, url: string, appearance: 'default' | 'outline' = 'default') => ({
  link: { type: 'custom' as const, label, url, appearance },
})

const meta = (title: string, description: string) => ({
  title: `${title} | MJCET ACM Student Chapter`,
  description,
})

const simpleHero = (title: string, intro: string, media?: Id): PageData['hero'] => ({
  type: 'lowImpact',
  media,
  richText: richText(heading(title, 'h1'), paragraph(intro)),
})

const card = (title: string, body: string, media: Id) => ({
  size: 'oneThird' as const,
  media,
  richText: richText(heading(title, 'h3'), paragraph(body)),
})

const home = (photos: Photos): PageData => ({
  slug: 'home',
  title: 'Home',
  _status: 'published',
  hero: {
    type: 'home',
    media: photos['chapter-ethnic-1'],
    letterPhotos: [
      'chapter-ethnic-6',
      'chapter-award',
      'chapter-hello-world',
      'chapter-ethnic-2',
      'chapter-ethnic-5',
      'chapter-ethnic-1',
      'chapter-ethnic-4',
      'chapter-ethnic-3',
    ].flatMap((name) => photos[name] ?? []),
    richText: richText(
      heading('ACM MJCET', 'h1'),
      paragraph(
        'Association for Computing Machinery Student Chapter at Muffakham Jah College of Engineering and Technology',
      ),
    ),
    links: [link('Join the mailing list', '/contact')],
  },
  layout: [
    {
      blockType: 'thesis',
      segments: [
        {
          text: 'Since 2014, the MJCET ACM Student',
          highlight: 'Chapter',
          enableLink: true,
          link: { type: 'custom', url: '/about' },
          discsLabel: 'About the chapter',
          discs: [{ name: 'MJCET ACM', logo: photos['chapter-ethnic-1'] }],
        },
        {
          text: 'has brought together students curious about computing. We host workshops, contests, talks and other',
          highlight: 'events',
          enableLink: true,
          link: { type: 'custom', url: '/events' },
          discsLabel: 'Chapter events',
          discs: [
            { name: 'Huntopia', logo: photos['event-huntopia'] },
            { name: 'DesignVerse', logo: photos['event-designverse'] },
            { name: 'AI Unlocked', logo: photos['event-ai-unlocked'] },
          ],
        },
        {
          text: ', and run ACM Garage and Hello World among our',
          highlight: 'initiatives',
          enableLink: true,
          link: { type: 'custom', url: '/initiatives' },
          discsLabel: 'Chapter initiatives',
          discs: [{ name: 'ACM Garage' }, { name: 'Hello World', logo: photos['event-hello-world-4'] }],
        },
        { text: '.' },
      ],
    },
    {
      blockType: 'eventStrip',
      heading: 'Recent events',
      intro: 'Workshops, contests and talks run by the chapter.',
      show: 'recent',
    },
    {
      blockType: 'sponsors',
      heading: 'Featured on our event posters',
      sponsors: [{ name: 'GitHub' }, { name: 'Google Gemini' }, { name: 'SoFi' }],
      note: 'Interested in sponsoring the chapter?',
      enableLink: true,
      link: { type: 'custom', label: 'Get in touch', url: '/contact' },
    },
    {
      blockType: 'speakers',
      heading: 'Past speakers and guests',
      speakers: [
        {
          name: 'Mohammed Saif ul Hasan',
          organisation: 'ServiceNow',
          event: 'Hello World',
          year: '2024',
        },
        {
          name: 'Google Student Ambassador',
          organisation: 'Gemini workshop',
          event: 'Hello World 4.0',
          year: '2025',
        },
        {
          name: 'Startup speakers',
          organisation: 'Entrepreneurial tech tales',
          event: 'SoFiVerse',
          year: '2023',
        },
      ],
    },
    {
      blockType: 'quotes',
      heading: 'From our posters',
      quotes: [
        {
          quote: 'From syntax to success: discover your career path.',
          name: 'Hello World 4.0',
          role: 'Event poster, 2025',
        },
        {
          quote: 'From calculations to creations, AI makes it extraordinary.',
          name: 'AI Unlocked',
          role: 'Event poster, 2024',
        },
      ],
    },
    {
      blockType: 'cta',
      richText: richText(
        heading('Stay in the loop', 'h2'),
        paragraph('Hear about the next workshops, contests and talks.'),
      ),
      links: [
        link('Join the mailing list', '/contact'),
        link('Join the community chat', '/contact', 'outline'),
      ],
    },
  ],
  meta: meta(
    'Home',
    'Official Student Chapter of ACM at Muffakham Jah College of Engineering and Technology (MJCET), Hyderabad.',
  ),
})

const about = (photos: Photos): PageData => ({
  slug: 'about',
  title: 'About',
  _status: 'published',
  hero: simpleHero(
    'About MJCET ACM',
    'The ACM student chapter of Muffakham Jah College of Engineering and Technology.',
    photos['chapter-ethnic-1'],
  ),
  layout: [
    {
      blockType: 'content',
      appearance: 'intro',
      columns: [
        {
          size: 'full',
          richText: richText(
            inline(
              'heading',
              [
                plain('Promoting '),
                bold('computing'),
                plain(', building '),
                bold('community'),
                plain(' and learning by '),
                bold('doing'),
                plain('.'),
              ],
              'h2',
            ),
            paragraph(
              "ACM MJCET is the college's student chapter of the Association for Computing Machinery. We promote interdisciplinary computing and professional development on campus.",
            ),
          ),
        },
      ],
    },
    {
      blockType: 'history',
      media: photos['chapter-ethnic-6'],
      label: 'Our history',
      heading: 'On campus since 2014',
      text: 'The Association for Computing Machinery is the world’s largest computing society. Its MJCET student chapter was established in 2014.',
      timeline: [
        { date: '2014', title: 'The MJCET chapter', text: 'ACM MJCET is established.' },
        {
          title: 'ACM Garage',
          text: 'An annual cohort programme where students explore new technologies and build projects together.',
        },
        {
          title: 'Hello World',
          text: 'The event for first-year students: a hands-on introduction to coding, teamwork and the chapter.',
          image: photos['chapter-hello-world'],
        },
      ],
    },
    {
      blockType: 'content',
      appearance: 'cards',
      heading: 'What we do',
      description: 'Three things shape life in the chapter.',
      columns: [
        card(
          'Workshops',
          'Practical sessions on AI, cloud, web development and more.',
          photos['chapter-hello-world'],
        ),
        card(
          'Contests and hackathons',
          'Challenges that turn ideas into working projects.',
          photos['chapter-award'],
        ),
        card(
          'Leadership and mentorship',
          'Officers and department teams who help students grow.',
          photos['chapter-ethnic-2'],
        ),
      ],
    },
    {
      blockType: 'cta',
      richText: richText(heading('Meet the people behind the chapter', 'h2')),
      links: [link('Meet the team', '/team')],
    },
  ],
  meta: meta('About', 'About the ACM Student Chapter at MJCET, Hyderabad, established in 2014.'),
})

const initiative = (name: string, description: string) => ({ name, description })

const initiatives = (photos: Photos): PageData => ({
  slug: 'initiatives',
  title: 'Initiatives',
  _status: 'published',
  hero: simpleHero(
    'Initiatives',
    'Programmes the chapter runs for students.',
    photos['chapter-ethnic-5'],
  ),
  layout: [
    {
      blockType: 'initiatives',
      initiatives: [
        initiative(
          'ACM Garage',
          'An annual cohort programme where students collaborate, explore new technologies and build projects together.',
        ),
        initiative(
          'Hello World',
          'The event for first-year students: a hands-on introduction to coding, teamwork and the chapter.',
        ),
      ],
    },
    {
      blockType: 'initiatives',
      heading: 'Past events',
      initiatives: [
        initiative('Huntopia', 'A treasure hunt of puzzles, clues and campus-wide exploration.'),
        initiative(
          'DesignVerse',
          'A design and deploy challenge covering posters, animation and web design.',
        ),
      ],
    },
  ],
  meta: meta('Initiatives', 'Programmes run by the ACM Student Chapter at MJCET, Hyderabad.'),
})

const social = (label: string, name: string, url: string) =>
  inline('paragraph', [plain(`${label}: `), linkTo(name, url, url.startsWith('https:'))])

const contact = (formId: number): PageData => ({
  slug: 'contact',
  title: 'Contact',
  _status: 'published',
  hero: simpleHero(
    'Contact MJCET ACM',
    'Questions about events, membership, workshops or working with the chapter? Send us a message and an officer will get back to you.',
  ),
  layout: [
    {
      blockType: 'content',
      blockName: 'Where to find us',
      columns: [
        {
          size: 'half',
          richText: richText(
            heading('Chapter address', 'h3'),
            paragraph(
              'Muffakham Jah College of Engineering & Technology',
              'Mount Pleasant, 8-2-249 to 267, Road No. 3, Banjara Hills',
              'Hyderabad, Telangana 500034, India',
            ),
          ),
        },
        {
          size: 'half',
          richText: richText(
            heading('Email and social', 'h3'),
            social('Email', CHAPTER_EMAIL, `mailto:${CHAPTER_EMAIL}`),
            social('Instagram', '@mjcet_acm', 'https://www.instagram.com/mjcet_acm/'),
            social('LinkedIn', 'ACM MJCET', 'https://www.linkedin.com/company/acmmjcet'),
          ),
        },
      ],
    },
    {
      blockType: 'formBlock',
      blockName: 'Contact form',
      form: formId,
      enableIntro: true,
      introContent: richText(heading('Send us a message', 'h2')),
    },
    // "Upcoming, then recent": an upcoming-only strip would show placeholder cards between events.
    { blockType: 'eventStrip', heading: 'Upcoming and recent events', show: 'recent' },
    { blockType: 'community', heading: 'Join the community' },
  ],
  meta: meta(
    'Contact',
    'Contact the ACM Student Chapter at Muffakham Jah College of Engineering and Technology (MJCET), Hyderabad.',
  ),
})

// Only the heading of the /events and /team routes; their lists come from the collections.
const routeHeading = (slug: string, title: string, intro: string): PageData => ({
  slug,
  title,
  _status: 'published',
  hero: simpleHero(title, intro),
  // A page needs one block; an empty Content block renders nothing.
  layout: [{ blockType: 'content', columns: [] }],
  meta: meta(title, intro),
})

export const redesignPages = (photos: Photos, formId: number): PageData[] => [
  home(photos),
  about(photos),
  initiatives(photos),
  contact(formId),
  routeHeading(
    'events',
    'Events',
    'Workshops, coding contests, hackathons and talks run by the chapter.',
  ),
  routeHeading('team', 'Team', 'The students and faculty who run the chapter, year by year.'),
]
