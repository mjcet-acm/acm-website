import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { seedRedesign } from '../content/seedRedesign'

// Content only, no schema change. Seeds the redesigned pages, team, past events and images.
// It only fills gaps and never overwrites an officer's edits; see `seedRedesign`.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // Seeding takes a minute; a second server process starting meanwhile must wait, or it would
  // seed the team twice.
  await db.execute(sql`SELECT pg_advisory_xact_lock(20261222)`)
  await seedRedesign({ payload, req })
}

// Nothing to undo safely: seeded documents cannot be told apart from ones officers have edited.
export async function down(_args: MigrateDownArgs): Promise<void> {}
