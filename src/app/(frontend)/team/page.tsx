import React from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Team } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PageHero } from '@/components/PageHero'
import { Board } from '@/components/Team/Board'
import { groupTeam, splitBoard } from '@/components/Team/groupTeam'
import { MemberDirectory } from '@/components/Team/MemberDirectory'
import { TeamAccordion } from '@/components/Team/TeamAccordion'
import styles from '@/components/Team/team.module.css'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import { queryPageBySlug } from '@/utilities/queryPageBySlug'

export const dynamic = 'force-dynamic'

const fallbackMeta: Metadata = {
  title: 'Team | MJCET ACM Student Chapter',
  description: 'The students and faculty who run the MJCET ACM Student Chapter, year by year.',
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await queryPageBySlug({ slug: 'team' })
  return page?.meta?.title ? generateMeta({ doc: page }) : fallbackMeta
}

async function findMembers(): Promise<Team[]> {
  if (!process.env.DATABASE_URL) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'team',
      depth: 1,
      draft: false,
      limit: 500,
      overrideAccess: false,
      pagination: false,
      sort: 'order',
      where: { _status: { equals: 'published' } },
    })
    return docs
  } catch (error) {
    console.warn('[TeamPage] Failed to fetch team members:', error)
    return []
  }
}

export default async function TeamPage() {
  const [{ isEnabled: draft }, page, members] = await Promise.all([
    draftMode(),
    queryPageBySlug({ slug: 'team' }),
    findMembers(),
  ])
  const { board, panels } = splitBoard(groupTeam(members))

  return (
    <article>
      {draft && <LivePreviewListener />}
      {page?.hero && page.hero.type !== 'none' ? (
        <RenderHero {...page.hero} />
      ) : (
        <PageHero title="Team" />
      )}

      <section className="section">
        <div className="container-wide">
          {board && <Board {...board} />}
          {panels.length > 0 ? (
            <TeamAccordion
              panels={panels.map(({ id, title, groups }) => ({
                id,
                title,
                content: <MemberDirectory groups={groups} />,
              }))}
            />
          ) : board ? null : (
            <div className={`empty-event ${styles.empty}`}>
              <span className="event-bracket" aria-hidden="true">
                [
              </span>
              <div>
                <h2>The team list is being updated</h2>
                <p>Check back soon to meet this year&apos;s committee.</p>
              </div>
              <span className="event-bracket" aria-hidden="true">
                ]
              </span>
            </div>
          )}
        </div>
      </section>

      {page?.layout && <RenderBlocks blocks={page.layout} />}
    </article>
  )
}
