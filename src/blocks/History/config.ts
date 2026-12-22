import type { Block } from 'payload'

export const History: Block = {
  slug: 'history',
  interfaceName: 'HistoryBlock',
  labels: { singular: 'Photo with story', plural: 'Photos with story' },
  fields: [
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      label: 'Photo',
      admin: { description: 'Wide photo, at least 1600 × 900 px.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          type: 'text',
          admin: { width: '30%', description: 'Small label, e.g. "Our history".' },
        },
        { name: 'heading', type: 'text', required: true, admin: { width: '70%' } },
      ],
    },
    { name: 'text', type: 'textarea' },
    {
      name: 'timeline',
      type: 'array',
      admin: {
        description: 'Optional milestones shown in order under the story.',
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'date',
              type: 'text',
              label: 'Year or date',
              admin: { width: '30%', placeholder: 'e.g., 2014' },
            },
            { name: 'title', type: 'text', required: true, admin: { width: '70%' } },
          ],
        },
        { name: 'text', type: 'textarea' },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Optional photo, at least 900 px wide.' },
        },
      ],
    },
  ],
}
