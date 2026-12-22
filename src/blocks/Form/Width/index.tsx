import * as React from 'react'

// Fields sit in a wrapping row: a 50% field shares the row with its neighbour, then stacks on narrow screens.
export const Width: React.FC<{
  children: React.ReactNode
  className?: string
  width?: number | string
}> = ({ children, className, width }) => {
  return (
    <div
      className={className}
      style={{
        flex: `1 1 calc(${Number(width) || 100}% - 1rem)`,
        minWidth: 'min(100%, 15rem)',
      }}
    >
      {children}
    </div>
  )
}
