import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { seedGallery } from '../content/seedGallery'

// Content only, no schema change: the Gallery page, its menu link, its first photos and the
// questions on the Contact page. See `seedGallery`.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`SELECT pg_advisory_xact_lock(20261226)`)
  await seedGallery({ payload, req })
}

// Nothing to undo safely: officers may have edited the same pages since.
export async function down(_args: MigrateDownArgs): Promise<void> {}
