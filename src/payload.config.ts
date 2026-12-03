import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Events } from './collections/Events'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Team } from './collections/Team'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { migrations } from './migrations'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Restrict Sharp to single-threaded sequential execution without in-memory caching on 1 GB host
sharp.concurrency(1)
sharp.cache(false)

export default buildConfig({
  endpoints: [
    {
      path: '/health',
      method: 'get',
      handler: async (req) => {
        const url = new URL(req.url || '/', 'http://localhost:3000')
        const type = url.searchParams.get('type') || 'liveness'

        if (type === 'liveness') {
          return Response.json(
            { status: 'ok', type: 'liveness', timestamp: new Date().toISOString() },
            { status: 200 },
          )
        }

        if (type === 'readiness') {
          try {
            await req.payload.count({ collection: 'users' })
            return Response.json(
              {
                status: 'ok',
                type: 'readiness',
                database: 'connected',
                timestamp: new Date().toISOString(),
              },
              { status: 200 },
            )
          } catch (error) {
            req.payload.logger.error({ err: error, message: 'Readiness check failed' })
            return Response.json(
              {
                status: 'error',
                type: 'readiness',
                database: 'disconnected',
                error: error instanceof Error ? error.message : 'Database check failed',
              },
              { status: 503 },
            )
          }
        }

        return Response.json({ error: 'Invalid health check type' }, { status: 400 })
      },
    },
  ],
  admin: {
    components: {
      beforeLogin: ['@/components/BeforeLogin'],
      beforeDashboard: ['@/components/BeforeDashboard'],
      graphics: {
        Logo: '@/components/AdminGraphics#AdminLogo',
        Icon: '@/components/AdminGraphics#AdminIcon',
      },
    },
    meta: {
      titleSuffix: ' | MJCET ACM admin',
      icons: [{ rel: 'icon', type: 'image/x-icon', url: '/favicon.ico' }],
      openGraph: { images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'noreply@localhost',
        defaultFromName: process.env.EMAIL_FROM_NAME || 'MJCET ACM Student Chapter',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 465),
          secure: (process.env.SMTP_SECURE ?? 'true') === 'true',
          auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
          tls: { rejectUnauthorized: process.env.SMTP_TLS_STRICT !== 'false' },
        },
      })
    : undefined,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    push: process.env.NODE_ENV !== 'production' && process.env.DB_PUSH !== 'false',
    migrationDir: path.resolve(dirname, 'migrations'),
    prodMigrations: migrations,
  }),
  collections: [Pages, Posts, Events, Team, Media, Categories, Users],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer],
  graphQL: {
    disablePlaygroundInProduction: true,
  },
  plugins,
  secret: process.env.PAYLOAD_SECRET || 'build-time-secret-placeholder-for-next-build',
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
