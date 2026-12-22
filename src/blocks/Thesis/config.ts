import type { Block } from 'payload'

import { link } from '@/fields/link'

export const Thesis: Block = {
  slug: 'thesis',
  interfaceName: 'ThesisBlock',
  labels: { singular: 'Thesis sentence', plural: 'Thesis sentences' },
  fields: [
    {
      name: 'segments',
      type: 'array',
      label: 'Sentence parts',
      admin: {
        description:
          'One large sentence, written in parts. Each part can end with highlighted words followed by a small stack of round logos.',
        initCollapsed: true,
      },
      minRows: 1,
      fields: [
        {
          name: 'text',
          type: 'textarea',
          required: true,
          admin: {
            description: 'Plain text of this part, e.g. "We host workshops backed by our".',
          },
        },
        {
          name: 'highlight',
          type: 'text',
          admin: {
            description: 'Optional words shown right before the logo stack, e.g. "sponsors".',
          },
        },
        {
          name: 'enableLink',
          type: 'checkbox',
          label: 'Link the highlighted words',
        },
        link({
          appearances: false,
          disableLabel: true,
          overrides: {
            admin: { condition: (_data, siblingData) => Boolean(siblingData?.enableLink) },
          },
        }),
        {
          name: 'discsLabel',
          type: 'text',
          label: 'Logo stack name',
          admin: { description: 'Read aloud by screen readers, e.g. "Our sponsors".' },
        },
        {
          name: 'discs',
          type: 'array',
          label: 'Logo stack',
          admin: {
            description: 'Round logos; three show at a time and a click shows the next three.',
            initCollapsed: true,
          },
          fields: [
            { name: 'name', type: 'text', required: true },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Square image, at least 200 × 200 px.' },
            },
          ],
        },
      ],
    },
  ],
}
