import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { CommunityBlock } from '@/blocks/Community/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { EventStripBlock } from '@/blocks/EventStrip/Component'
import { FaqBlock } from '@/blocks/Faq/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { HistoryBlock } from '@/blocks/History/Component'
import { InitiativesBlock } from '@/blocks/Initiatives/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { QuotesBlock } from '@/blocks/Quotes/Component'
import { SpeakersBlock } from '@/blocks/Speakers/Component'
import { SponsorsBlock } from '@/blocks/Sponsors/Component'
import { ThesisBlock } from '@/blocks/Thesis/Component'

const blockComponents = {
  archive: ArchiveBlock,
  community: CommunityBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  eventStrip: EventStripBlock,
  faq: FaqBlock,
  formBlock: FormBlock,
  history: HistoryBlock,
  initiatives: InitiativesBlock,
  mediaBlock: MediaBlock,
  quotes: QuotesBlock,
  speakers: SpeakersBlock,
  sponsors: SponsorsBlock,
  thesis: ThesisBlock,
}

// These draw their own full-width <section> with the design's spacing.
const fullBleed = new Set([
  'community',
  'cta',
  'eventStrip',
  'faq',
  'history',
  'initiatives',
  'quotes',
  'speakers',
  'sponsors',
  'thesis',
])

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
  // Home shows events as large stacked cards instead of small ones.
  stackEvents?: boolean
}> = (props) => {
  const { blocks, stackEvents } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              const rendered = (
                // @ts-expect-error there may be some mismatch between the expected types here
                <Block {...block} disableInnerContainer stackEvents={stackEvents} />
              )
              const wide =
                fullBleed.has(blockType) ||
                (blockType === 'content' && block.appearance !== 'default')
              return wide ? (
                <Fragment key={index}>{rendered}</Fragment>
              ) : (
                <div className="my-16" key={index}>
                  {rendered}
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
