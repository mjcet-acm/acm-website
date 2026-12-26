import React from 'react'

import { Card, CardPostData } from '@/components/Card'

export type Props = {
  posts: CardPostData[]
}

export const CollectionArchive: React.FC<Props> = ({ posts }) => {
  return (
    <div className="l-shell grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
      {posts?.map((result, index) =>
        typeof result === 'object' && result !== null ? (
          <Card doc={result} relationTo="posts" showCategories key={result.slug ?? index} />
        ) : null,
      )}
    </div>
  )
}
