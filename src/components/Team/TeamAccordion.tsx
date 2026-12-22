'use client'

import React, { useState } from 'react'

import styles from './team.module.css'

// One open panel at a time; the first starts open. Panels stay in the HTML for search engines
// and no-JS readers, and closed ones are inert so keyboard focus skips them.
export function TeamAccordion({
  panels,
}: {
  panels: { id: string; title: string; content: React.ReactNode }[]
}) {
  const [open, setOpen] = useState<string | null>(panels[0]?.id ?? null)

  return (
    <div className={`team-accordion ${styles.accordion}`}>
      {panels.map(({ id, title, content }) => {
        const isOpen = open === id
        return (
          <section className="team-accordion-item" data-open={isOpen} key={id}>
            <h2>
              <button
                className="team-accordion-trigger"
                type="button"
                aria-expanded={isOpen}
                aria-controls={`team-panel-${id}`}
                id={`team-trigger-${id}`}
                onClick={() => setOpen(isOpen ? null : id)}
              >
                <span className="team-accordion-title">{title}</span>
                <span className="team-accordion-icon" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
            </h2>
            <div
              className="team-accordion-panel"
              id={`team-panel-${id}`}
              role="region"
              aria-labelledby={`team-trigger-${id}`}
              inert={!isOpen}
            >
              <div className="team-accordion-panel-inner">{content}</div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
