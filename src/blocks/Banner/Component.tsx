import type { BannerBlock as BannerBlockProps } from 'src/payload-types'

import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

type Props = {
  className?: string
} & BannerBlockProps

export const BannerBlock: React.FC<Props> = ({ className, content, style }) => {
  if (!content) return null

  return (
    <div className={cn('mx-auto my-8 w-full', className)}>
      <div
        className={cn(
          'flex items-center rounded-[0.75rem] border px-5 py-4 leading-relaxed text-foreground [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4',
          {
            'border-primary/30 bg-accent': style === 'info',
            'border-error bg-error/30': style === 'error',
            'border-success bg-success/30': style === 'success',
            'border-warning bg-warning/30': style === 'warning',
          },
        )}
      >
        <RichText data={content} enableGutter={false} enableProse={false} />
      </div>
    </div>
  )
}
