import type { Block } from 'payload'

export const Initiatives: Block = {
  slug: 'initiatives',
  interfaceName: 'InitiativesBlock',
  labels: { singular: 'Initiatives list', plural: 'Initiatives lists' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      admin: { description: 'Optional, e.g. "Past projects".' },
    },
    {
      name: 'initiatives',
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
        { name: 'description', type: 'textarea' },
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Logo on a transparent background, about 440 × 220 px.' },
        },
      ],
    },
  ],
}
