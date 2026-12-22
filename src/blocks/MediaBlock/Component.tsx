import type { StaticImageData } from 'next/image'

import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

import type { MediaBlock as MediaBlockProps } from '@/payload-types'

import { Media } from '../../components/Media'

type Props = MediaBlockProps & {
  breakout?: boolean
  captionClassName?: string
  className?: string
  enableGutter?: boolean
  imgClassName?: string
  staticImage?: StaticImageData
  disableInnerContainer?: boolean
}

export const MediaBlock: React.FC<Props> = (props) => {
  const {
    captionClassName,
    className,
    enableGutter = true,
    imgClassName,
    media,
    staticImage,
    disableInnerContainer,
  } = props

  if (!media && !staticImage) return null

  let caption
  if (media && typeof media === 'object') caption = media.caption

  return (
    <figure
      className={cn(
        'm-0',
        {
          'container-wide': enableGutter,
        },
        className,
      )}
    >
      <Media
        imgClassName={cn('w-full h-auto rounded-[0.35rem] bg-muted', imgClassName)}
        resource={media}
        src={staticImage}
        size="(max-width: 1220px) 100vw, 1180px"
      />
      {caption && (
        <figcaption
          className={cn(
            'mt-4 text-sm leading-relaxed text-muted-foreground',
            {
              'container-wide': !disableInnerContainer,
            },
            captionClassName,
          )}
        >
          <RichText data={caption} enableGutter={false} enableProse={false} />
        </figcaption>
      )}
    </figure>
  )
}
