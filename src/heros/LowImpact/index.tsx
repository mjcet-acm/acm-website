import React from 'react'

import type { Page } from '@/payload-types'

import { PageHero } from '@/components/PageHero'
import RichText from '@/components/RichText'

export const LowImpactHero: React.FC<Page['hero']> = ({ media, richText }) => {
  return (
    <PageHero media={media}>
      {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
    </PageHero>
  )
}
