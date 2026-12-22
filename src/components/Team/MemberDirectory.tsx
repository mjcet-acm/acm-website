import React, { type CSSProperties } from 'react'

import type { Team } from '@/payload-types'

import { initials } from '@/blocks/initials'
import { Media } from '@/components/Media'
import { SocialIcon } from '@/components/SocialIcon'

import type { TeamGroup } from './groupTeam'
import styles from './team.module.css'

const socialLinks = [
  { key: 'linkedin', icon: 'linkedin', label: 'LinkedIn' },
  { key: 'github', icon: 'github', label: 'GitHub' },
  { key: 'twitter', icon: 'x', label: 'X' },
  { key: 'portfolio', icon: 'website', label: 'Website' },
] as const

// Only web links from the CMS become hrefs; anything else (e.g. "javascript:") is dropped.
const isWebUrl = (url?: string | null): url is string => Boolean(url && /^https?:\/\//i.test(url))

function Member({ member, index, Name }: { member: Team; index: number; Name: 'h3' | 'h4' }) {
  const photo = member.photo && typeof member.photo === 'object' ? member.photo : null
  const links = socialLinks.filter(({ key }) => isWebUrl(member.socials?.[key]))

  return (
    <article className="current-directory-row" style={{ '--row-index': index } as CSSProperties}>
      <div className="current-avatar" aria-hidden="true">
        {photo ? (
          <Media
            resource={photo}
            htmlElement={null}
            alt=""
            fill
            pictureClassName="absolute inset-0"
            imgClassName="object-cover"
            size="76px"
          />
        ) : (
          <span>{initials(member.name)}</span>
        )}
      </div>
      <div className="member-details">
        <div className="member-copy">
          <Name className={styles.name}>{member.name}</Name>
          <p>{member.role}</p>
          {member.tier === 'faculty' && member.position && <p>{member.position}</p>}
        </div>
        {links.length > 0 && (
          <div className="member-actions">
            {links.map(({ key, icon, label }) => (
              <a
                className="member-action"
                key={key}
                href={member.socials![key]!}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on ${label}`}
                title={label}
              >
                <SocialIcon name={icon} />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

export function MemberDirectory({ groups }: { groups: TeamGroup[] }) {
  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <div key={group.label || 'members'}>
          {group.label && <h3 className={styles.groupLabel}>{group.label}</h3>}
          <div className="current-directory">
            {group.members.map((member, i) => (
              <Member member={member} index={i} Name={group.label ? 'h4' : 'h3'} key={member.id} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
