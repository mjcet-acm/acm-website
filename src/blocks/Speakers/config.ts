import type { Block } from 'payload'

export const Speakers: Block = {
  slug: 'speakers',
  interfaceName: 'SpeakersBlock',
  labels: { singular: 'Speakers', plural: 'Speakers' },
  fields: [
    { name: 'heading', type: 'text', required: true, defaultValue: 'Past speakers and guests' },
    {
      name: 'speakers',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
            { name: 'organisation', type: 'text', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'event',
              type: 'text',
              admin: { width: '50%', description: 'The chapter event they spoke at.' },
            },
            { name: 'year', type: 'text', admin: { width: '50%', placeholder: 'e.g., 2024' } },
          ],
        },
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Optional square portrait, at least 400 × 400 px.' },
        },
      ],
    },
  ],
}
