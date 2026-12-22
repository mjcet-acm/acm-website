import React from 'react'

import type { CommunityBlock as CommunityBlockProps } from '@/payload-types'

import { getCachedGlobal } from '@/utilities/getGlobals'
import { footerFallback } from '@/Footer/fallback'

// Stub: plain links. The cards come from the Footer global's social and community links.
export async function CommunityBlock({ heading }: CommunityBlockProps) {
  const footer = await getCachedGlobal('footer', 1)()
  const links = footer?.socialLinks?.length ? footer.socialLinks : (footerFallback.socialLinks ?? [])
  if (!links.length) return null

  return (
    <section className="section">
      <div className="container-wide centered-copy">
        <h2>{heading}</h2>
      </div>
      <div className="container-wide community-grid">
        {links.map((item) => (
          <a className="community-card" href={item.url} key={item.url}>
            <div>
              <h3>{item.label}</h3>
              {item.description && <p>{item.description}</p>}
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
