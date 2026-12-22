import React from 'react'

import type { CommunityBlock as CommunityBlockProps } from '@/payload-types'

import { SocialIcon } from '@/components/SocialIcon'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { footerFallback } from '@/Footer/fallback'

import styles from './styles.module.css'

// "Join the community" cards, one per social or community link in the Footer global.
export async function CommunityBlock({ heading }: CommunityBlockProps) {
  const footer = await getCachedGlobal('footer', 1)()
  const links = footer?.socialLinks?.length
    ? footer.socialLinks
    : (footerFallback.socialLinks ?? [])
  if (!links.length) return null

  return (
    <section className={`section ${styles.section}`}>
      <div className="container-wide centered-copy">
        <h2>{heading}</h2>
      </div>
      <ul className={`container-wide community-grid ${styles.grid}`}>
        {links.map((item) => {
          const external = /^https?:/i.test(item.url)
          return (
            <li key={item.url}>
              <a
                className="community-card"
                href={item.url}
                {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                <span className={styles.icon}>
                  <SocialIcon name={item.platform} />
                </span>
                <div>
                  <h3>{item.label}</h3>
                  {item.description && <p>{item.description}</p>}
                </div>
                <svg className={styles.arrow} viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 12 12 4M5.5 4H12v6.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
