import Link from 'next/link'
import React from 'react'

import { PageHero } from '@/components/PageHero'

export default function NotFound() {
  return (
    <PageHero title="Page not found" lazyFallback>
      <p className="page-hero-description">
        The link may be old, or the page may have moved.
      </p>
      <div className="page-hero-actions">
        <Link className="button button-light" href="/">
          Go to the home page
        </Link>
        <Link className="button button-outline-light" href="/events">
          See events
        </Link>
      </div>
    </PageHero>
  )
}
