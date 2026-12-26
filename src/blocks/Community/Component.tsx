import { ArrowUpRight } from 'lucide-react'
import React from 'react'

import type { CommunityBlock as CommunityBlockProps } from '@/payload-types'

import { SocialIcon } from '@/components/SocialIcon'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { footerFallback } from '@/Footer/fallback'

// "Join the community": one large row per social or community link in the Footer global.
export async function CommunityBlock({ heading }: CommunityBlockProps) {
  const footer = await getCachedGlobal('footer', 1)()
  const links = footer?.socialLinks?.length
    ? footer.socialLinks
    : (footerFallback.socialLinks ?? [])
  if (!links.length) return null

  return (
    <section className="l-shell l-section">
      <h2 className="l-display l-display-lg l-reveal">{heading}</h2>
      <ul className="mt-[clamp(2.5rem,5vw,4.5rem)] border-t border-line">
        {links.map((item) => (
          <li className="border-b border-line" key={item.url}>
            <a
              className="l-service-row group items-center"
              href={item.url}
              {...(/^https?:/i.test(item.url) ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              <span className="self-center [&_svg]:size-7">
                <SocialIcon name={item.platform} />
              </span>
              <span className="l-display l-display-md l-service-title">{item.label}</span>
              <span className="l-service-summary text-mute">{item.description}</span>
              <span className="l-arrow-circle l-service-arrow" aria-hidden="true">
                <ArrowUpRight className="size-5" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
