import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { PageHero } from '@/components/PageHero'
import RichText from '@/components/RichText'

// Stub: the finished hero adds the WebGL glyphs, photo-filled ACM letters and scroll cue.
export const HomeHero: React.FC<Page['hero']> = ({ links, media, richText }) => (
  <PageHero media={media}>
    {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
    {links && links.length > 0 && (
      <div className="page-hero-actions">
        {links.map(({ link }, i) => (
          <CMSLink key={i} {...link} />
        ))}
      </div>
    )}
  </PageHero>
)
