import type { Block } from 'payload'

export const Community: Block = {
  slug: 'community',
  interfaceName: 'CommunityBlock',
  labels: { singular: 'Community links', plural: 'Community links' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Join the community',
      admin: {
        description:
          'The cards are the social and community links from Admin > Globals > Footer.',
      },
    },
  ],
}
