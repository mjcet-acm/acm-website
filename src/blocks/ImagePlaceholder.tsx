import React from 'react'

import { cn } from '@/utilities/ui'

import styles from './ImagePlaceholder.module.css'

// Stands in for a photo an officer has not uploaded yet, or shows a name in place of a missing logo. Fills its positioned parent.
export function ImagePlaceholder({
  className,
  label = 'Replace photo',
}: {
  className?: string
  label?: string
}) {
  return (
    <span aria-hidden="true" className={cn(styles.placeholder, className)}>
      <span>{label}</span>
    </span>
  )
}
