import { getPayload } from 'payload'

type MigrateArgs = Parameters<Awaited<ReturnType<typeof getPayload>>['db']['migrate']>[0]

// Apply the committed migrations once, before any test file runs. Without this, two test
// files can race to create the schema on an empty database.
export default async function setup() {
  process.env.DB_PUSH = 'false'
  const { default: config } = await import('./src/payload.config')
  const payload = await getPayload({ config: await config })
  // Passed in directly: reading them from disk goes through Payload's own loader, which cannot
  // resolve the '@payloadcms/db-postgres' types import inside the migration files under vitest.
  const { migrations } = await import('./src/migrations')
  await payload.db.migrate({ migrations } as MigrateArgs)
  await payload.destroy()
}
