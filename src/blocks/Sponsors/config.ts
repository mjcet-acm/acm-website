import type { Block } from 'payload'

import { link } from '@/fields/link'

export const Sponsors: Block = {
  slug: 'sponsors',
  interfaceName: 'SponsorsBlock',
  labels: { singular: 'Sponsors', plural: 'Sponsors' },
  fields: [
    { name: 'heading', type: 'text', required: true, defaultValue: 'Supported by our sponsors' },
    {
      name: 'sponsors',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'url',
              type: 'text',
              label: 'Website',
              admin: { width: '50%', placeholder: 'https://…' },
            },
          ],
        },
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description:
              'Transparent PNG or SVG of a one-colour logo, about 600 px wide. It shows grey and turns to the brand colour on hover.',
          },
        },
        {
          name: 'color',
          type: 'text',
          label: 'Brand colour',
          admin: { placeholder: '#1360e8' },
        },
      ],
    },
    {
      name: 'note',
      type: 'text',
      admin: {
        description: 'Short line under the logos, e.g. "Interested in sponsoring the chapter?"',
      },
    },
    { name: 'enableLink', type: 'checkbox', label: 'Add a link after the note' },
    link({
      appearances: false,
      overrides: {
        admin: { condition: (_data, siblingData) => Boolean(siblingData?.enableLink) },
      },
    }),
  ],
}
