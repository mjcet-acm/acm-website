import { Banner } from '@payloadcms/ui/elements/Banner'
import { getPayload } from 'payload'
import React from 'react'

import config from '@payload-config'

import './index.scss'

const baseClass = 'before-dashboard'

async function countDocs(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection: 'events' | 'posts' | 'team' | 'form-submissions' | 'users',
  where?: Record<string, unknown>,
) {
  try {
    const res = await payload.count({ collection, where: where as never, overrideAccess: true })
    return res.totalDocs
  } catch {
    return null
  }
}

const BeforeDashboard: React.FC = async () => {
  const payload = await getPayload({ config })
  const now = new Date().toISOString()

  const [upcoming, drafts, team, registrations, officers] = await Promise.all([
    countDocs(payload, 'events', {
      and: [{ _status: { equals: 'published' } }, { startDate: { greater_than_equal: now } }],
    }),
    countDocs(payload, 'posts', { _status: { equals: 'draft' } }),
    countDocs(payload, 'team', { _status: { equals: 'published' } }),
    countDocs(payload, 'form-submissions'),
    countDocs(payload, 'users', { active: { not_equals: false } }),
  ])

  const stats: [string, number | null][] = [
    ['Upcoming events', upcoming],
    ['Draft posts', drafts],
    ['Published team members', team],
    ['Registrations received', registrations],
    ['Active officers', officers],
  ]

  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>MJCET ACM Student Chapter: site dashboard</h4>
      </Banner>

      <ul className={`${baseClass}__stats`}>
        {stats.map(([label, value]) => (
          <li key={label}>
            <strong>{value ?? '-'}</strong>
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <ul className={`${baseClass}__instructions`}>
        <li>
          Add or change <a href="/admin/collections/events">events</a>, the{' '}
          <a href="/admin/collections/team">team</a> and{' '}
          <a href="/admin/collections/posts">news posts</a>. Publishing updates the website at once.
        </li>
        <li>
          See who registered under <a href="/admin/collections/form-submissions">registrations</a>.
        </li>
        <li>
          Owners manage officers under <a href="/admin/collections/users">Team Access</a>: invite,
          change a role, or untick Active when someone leaves.
        </li>
        <li>
          <a href="/" target="_blank" rel="noopener noreferrer">
            Open the live website
          </a>
        </li>
      </ul>
    </div>
  )
}

export default BeforeDashboard
