import React from 'react'

import type { FaqBlock as FaqBlockProps } from '@/payload-types'

// Lucenta's "Good to know": questions that open in place.
export const FaqBlock: React.FC<FaqBlockProps> = ({ heading, items }) => {
  if (!items?.length) return null

  return (
    <section className="l-on-ink l-section" data-header-tone="dark">
      <div className="l-shell grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="l-display l-display-lg">{heading}</h2>
        </div>
        <div className="lg:col-span-8">
          {items.map((item, i) => (
            <details className="l-faq" key={item.id ?? i}>
              <summary>
                <span className="l-display l-display-sm">{item.question}</span>
                <span className="l-faq-icon" aria-hidden="true" />
              </summary>
              <p className="l-lead max-w-[56ch] pb-8 whitespace-pre-line">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
