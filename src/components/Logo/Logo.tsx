import clsx from 'clsx'
import React from 'react'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

// The chapter wordmark is single-colour: navy on light backgrounds, white on dark ones.
export const Logo: React.FC<Props> = (props) => {
  const { loading: loadingFromProps, priority: priorityFromProps, className } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'
  const shared = {
    width: 233,
    height: 120,
    loading,
    fetchPriority: priority,
    decoding: 'async' as const,
  }

  return (
    <>
      {/* eslint-disable @next/next/no-img-element */}
      <img
        alt="ACM MJCET Student Chapter"
        {...shared}
        className={clsx('h-10 w-auto object-contain select-none dark:hidden', className)}
        src="/logo-navy.png"
      />
      <img
        alt="ACM MJCET Student Chapter"
        {...shared}
        className={clsx('hidden h-10 w-auto object-contain select-none dark:block', className)}
        src="/logo-white.png"
      />
    </>
  )
}
