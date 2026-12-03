import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

export const SITE_NAME = 'MJCET ACM Student Chapter'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'Official website of the MJCET ACM Student Chapter at Muffakham Jah College of Engineering and Technology, Hyderabad. Advancing computing as a science and profession.',
  images: [
    {
      url: `${getServerSideURL()}/og-image.png`,
      width: 1200,
      height: 630,
      alt: 'ACM MJCET Student Chapter',
    },
  ],
  siteName: SITE_NAME,
  title: SITE_NAME,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
