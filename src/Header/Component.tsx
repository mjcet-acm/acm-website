import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'

import { toNavItems } from './navItems'

export async function Header() {
  const headerData = await getCachedGlobal('header', 1)()

  return <HeaderClient items={toNavItems(headerData?.navItems)} />
}
