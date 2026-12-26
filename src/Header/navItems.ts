import type { Header } from '@/payload-types'

import { resolveHref } from '@/components/Link'

export type NavItem = {
  href: string
  label: string
  newTab?: boolean | null
  highlight?: boolean | null
}

// Shown until officers save their own menu in Admin > Globals > Header, and when the database is down.
export const defaultNavItems: NavItem[] = [
  { href: '/about', label: 'About' },
  { href: '/events', label: 'Events' },
  { href: '/team', label: 'Team' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/initiatives', label: 'Initiatives' },
  { href: '/contact', label: 'Contact', highlight: true },
]

export const toNavItems = (items: Header['navItems']): NavItem[] => {
  const resolved = (items ?? []).flatMap(({ link, highlight }) => {
    const href = resolveHref(link)
    return href && link.label ? [{ href, label: link.label, newTab: link.newTab, highlight }] : []
  })
  return resolved.length > 0 ? resolved : defaultNavItems
}
