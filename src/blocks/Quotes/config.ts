import type { Block } from 'payload'

export const Quotes: Block = {
  slug: 'quotes',
  interfaceName: 'QuotesBlock',
  labels: { singular: 'Quotes', plural: 'Quotes' },
  fields: [
    { name: 'heading', type: 'text', required: true, defaultValue: 'In their words' },
    {
      name: 'quotes',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        { name: 'quote', type: 'textarea', required: true },
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
            { name: 'role', type: 'text', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'sourceLabel',
              type: 'text',
              label: 'Source',
              admin: { width: '50%', description: 'Where the quote appeared (optional).' },
            },
            {
              name: 'sourceUrl',
              type: 'text',
              label: 'Source link',
              admin: { width: '50%', placeholder: 'https://…' },
            },
          ],
        },
      ],
    },
  ],
}
