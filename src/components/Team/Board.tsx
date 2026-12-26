import React from 'react'

import { initials } from '@/blocks/initials'
import { Media } from '@/components/Media'
import { SocialIcon } from '@/components/SocialIcon'

import type { TeamBoard } from './groupTeam'
import { isWebUrl, socialLinks } from './MemberDirectory'

// Lucenta's team grid: large portraits of this year's governing body.
export function Board({ title, members }: TeamBoard) {
  return (
    <div className="mb-[clamp(4rem,8vw,8rem)]">
      <h2 className="l-display l-display-lg">Governing body</h2>
      <p className="l-meta mt-4">{title}</p>
      <ul className="mt-[clamp(2.5rem,5vw,4rem)] grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {members.map((member) => (
          <li key={member.id}>
            <div className="l-media aspect-3/4 rounded-(--l-radius)">
              {member.photo && typeof member.photo === 'object' ? (
                <Media
                  resource={member.photo}
                  htmlElement={null}
                  alt={`Portrait of ${member.name}`}
                  fill
                  size="(max-width: 1024px) 50vw, 25vw"
                  imgClassName="object-cover object-top"
                />
              ) : (
                <span
                  className="l-display l-display-xl grid h-full place-items-center text-mute"
                  aria-hidden="true"
                >
                  {initials(member.name)}
                </span>
              )}
            </div>
            <h3 className="l-display l-display-sm mt-4">{member.name}</h3>
            <p className="mt-1 text-mute">{member.role}</p>
            <div className="mt-3 flex gap-1.5">
              {socialLinks.map(({ key, icon, label }) => {
                const url = member.socials?.[key]
                return (
                  isWebUrl(url) && (
                    <a
                      className="l-social [&_svg]:size-4"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} on ${label}`}
                      key={key}
                    >
                      <SocialIcon name={icon} />
                    </a>
                  )
                )
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
