import Link from 'next/link'
import React from 'react'

import { cn } from '@/utilities/ui'

import styles from './index.module.css'

const href = (page: number) => (page === 1 ? '/posts' : `/posts/page/${page}`)

// Previous / next and the neighbouring page numbers, as real links.
export const Pagination: React.FC<{
  className?: string
  page: number
  totalPages: number
}> = ({ className, page, totalPages }) => {
  const pages = [page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages)

  return (
    <nav aria-label="Pages" className={cn(styles.pagination, className)}>
      {page > 1 ? (
        <Link className={styles.step} href={href(page - 1)} rel="prev">
          Previous
        </Link>
      ) : (
        <span className={styles.step} aria-disabled="true">
          Previous
        </span>
      )}
      <ul>
        {pages[0] > 1 && <li aria-hidden="true">…</li>}
        {pages.map((n) => (
          <li key={n}>
            <Link
              className={styles.page}
              href={href(n)}
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Page ${n}`}
            >
              {n}
            </Link>
          </li>
        ))}
        {pages[pages.length - 1] < totalPages && <li aria-hidden="true">…</li>}
      </ul>
      {page < totalPages ? (
        <Link className={styles.step} href={href(page + 1)} rel="next">
          Next
        </Link>
      ) : (
        <span className={styles.step} aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  )
}
