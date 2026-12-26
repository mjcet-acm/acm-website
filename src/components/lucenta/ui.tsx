import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { cn } from '@/utilities/ui'

// Small pieces ported from Lucenta (MIT, see docs/THIRD_PARTY.md).

export const pad = (n: number) => String(n).padStart(2, '0')

// A label that rolls up to a copy of itself when its link or button is hovered.
export const Roll = ({ text }: { text: string }) => (
  <span className="l-roll">
    <span data-text={text}>{text}</span>
  </span>
)

export function LinkButton({
  href,
  label,
  ghost,
  newTab,
  className,
}: {
  href: string
  label: string
  ghost?: boolean
  newTab?: boolean | null
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn('l-btn', ghost && 'l-btn-ghost', className)}
      {...(newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
    >
      <Roll text={label} />
      <span className="l-btn-dot">
        <ArrowRight className="size-4" aria-hidden="true" />
      </span>
    </Link>
  )
}

export function SectionHead({
  title,
  link,
}: {
  title: string
  link?: { label: string; href: string }
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <h2 className="l-display l-display-lg l-reveal">{title}</h2>
      {link && <LinkButton {...link} ghost className="l-reveal" />}
    </div>
  )
}
