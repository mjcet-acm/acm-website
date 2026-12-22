import React from 'react'

import { Card, CardPostData } from '@/components/Card'

export type Props = {
  posts: CardPostData[]
}

export const CollectionArchive: React.FC<Props> = ({ posts }) => {
  return (
    <div className="container-wide about-card-grid">
      {posts?.map((result, index) =>
        typeof result === 'object' && result !== null ? (
          <Card doc={result} relationTo="posts" showCategories key={result.slug ?? index} />
        ) : null,
      )}
    </div>
  )
}
