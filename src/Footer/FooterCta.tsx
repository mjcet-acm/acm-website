'use client'

import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// The large closing link; the contact page itself does not need it.
export function FooterCta() {
  if (usePathname() === '/contact') return null

  return (
    <div className="container-wide">
      <Link className="footer-cta" href="/contact">
        Let’s talk
        <span aria-hidden="true">
          <ArrowUpRight />
        </span>
      </Link>
    </div>
  )
}
