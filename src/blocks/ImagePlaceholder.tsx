import React from 'react'

import { cn } from '@/utilities/ui'

import styles from './ImagePlaceholder.module.css'

// Stands in for a photo or logo an officer has not uploaded yet. Fills its positioned parent.
export function ImagePlaceholder({
  className,
  label = 'Replace photo',
}: {
  className?: string
  label?: 'Replace photo' | 'Your logo'
}) {
  return (
    <span aria-hidden="true" className={cn(styles.placeholder, className)}>
      <span>{label}</span>
    </span>
  )
}
