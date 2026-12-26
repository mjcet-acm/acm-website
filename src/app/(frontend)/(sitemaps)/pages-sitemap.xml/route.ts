import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

export const dynamic = 'force-dynamic'

const getPagesSitemap = unstable_cache(
  async () => {
    const SITE_URL =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://example.com'

    const dateFallback = new Date().toISOString()

    const defaultSitemap = [
      {
        loc: `${SITE_URL}/search`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/posts`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/events`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/team`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/gallery`,
        lastmod: dateFallback,
      },
    ]

    if (!process.env.DATABASE_URL) {
      return defaultSitemap
    }

    try {
      const payload = await getPayload({ config })
      const events = await payload.find({
        collection: 'events',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        where: {
          _status: {
            equals: 'published',
          },
        },
        select: {
          slug: true,
          updatedAt: true,
        },
      })
      const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
      })

      const sitemap = results.docs
        ? results.docs
            .filter((page) => Boolean(page?.slug))
            .map((page) => {
              return {
                loc: page?.slug === 'home' ? `${SITE_URL}/` : `${SITE_URL}/${page?.slug}`,
                lastmod: page.updatedAt || dateFallback,
              }
            })
        : []

      const eventsSitemap = events.docs
        .filter((event) => Boolean(event?.slug))
        .map((event) => ({
          loc: `${SITE_URL}/events/${event.slug}`,
          lastmod: event.updatedAt || dateFallback,
        }))

      // The "events", "team" and "gallery" pages hold those routes' headings; keep one entry per URL.
      const all = [...defaultSitemap, ...sitemap, ...eventsSitemap]
      return [...new Map(all.map((entry) => [entry.loc, entry])).values()]
    } catch {
      return defaultSitemap
    }
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
