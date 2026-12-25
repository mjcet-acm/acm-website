'use client'

import { ArrowUpRight } from 'lucide-react'
import React, { useRef, useState } from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'

import styles from './styles.module.css'

export type Row = {
  key: string
  name: string
  description?: string | null
  href?: string | null
  image?: MediaType | null
}

// Large numbered rows that flood with colour; on a mouse, the row's picture trails the pointer.
export function InitiativeRows({ rows, Title }: { rows: Row[]; Title: 'h2' | 'h3' }) {
  const float = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<string | null>(null)

  return (
    <div
      className={styles.rows}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        const row = (event.target as Element).closest<HTMLElement>('[data-row]')
        setActive(row?.dataset.row ?? null)
        if (float.current) {
          float.current.style.translate = `${event.clientX - box.left}px ${event.clientY - box.top}px`
        }
      }}
      onPointerLeave={() => setActive(null)}
    >
      {rows.map((row, i) => {
        const content = (
          <>
            <span className={styles.number} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <Title>{row.name}</Title>
            <p>{row.description}</p>
            {row.href && (
              <span className={styles.arrow} aria-hidden="true">
                <ArrowUpRight />
              </span>
            )}
          </>
        )
        return row.href ? (
          <a
            className={styles.row}
            data-row={row.key}
            href={row.href}
            key={row.key}
            {...(/^https?:/i.test(row.href) ? { target: '_blank', rel: 'noreferrer' } : {})}
          >
            {content}
          </a>
        ) : (
          <div className={styles.row} data-row={row.key} key={row.key}>
            {content}
          </div>
        )
      })}
      <div className={styles.float} ref={float} aria-hidden="true">
        {rows.map(
          (row) =>
            row.image && (
              <div data-active={active === row.key || undefined} key={row.key}>
                <Media resource={row.image} htmlElement={null} alt="" fill size="320px" />
              </div>
            ),
        )}
      </div>
    </div>
  )
}
