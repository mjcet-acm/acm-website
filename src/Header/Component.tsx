import { footerFallback } from '@/Footer/fallback'
import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'

import { HeaderClient } from './Component.client'
import { toNavItems } from './navItems'

export async function Header() {
  const [header, footer] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getCachedGlobal('footer', 1)(),
  ])

  return (
    <HeaderClient
      items={toNavItems(header?.navItems)}
      contact={{
        email: footer?.email || footerFallback.email,
        socialLinks: footer?.socialLinks?.length ? footer.socialLinks : footerFallback.socialLinks,
      }}
    />
  )
}
