import type { Block, Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { link } from '@/fields/link'

const columnFields: Field[] = [
  {
    name: 'size',
    type: 'select',
    defaultValue: 'oneThird',
    options: [
      {
        label: 'One Third',
        value: 'oneThird',
      },
      {
        label: 'Half',
        value: 'half',
      },
      {
        label: 'Two Thirds',
        value: 'twoThirds',
      },
      {
        label: 'Full',
        value: 'full',
      },
    ],
  },
  {
    name: 'richText',
    type: 'richText',
    editor: lexicalEditor({
      features: ({ rootFeatures }) => {
        return [
          ...rootFeatures,
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ]
      },
    }),
    label: false,
  },
  {
    name: 'media',
    type: 'upload',
    relationTo: 'media',
    admin: {
      condition: (_data, _siblingData, { blockData }) => blockData?.appearance === 'cards',
      description: 'Card photo, 16:9, at least 900 × 506 px.',
    },
  },
  {
    name: 'enableLink',
    type: 'checkbox',
  },
  link({
    overrides: {
      admin: {
        condition: (_data, siblingData) => {
          return Boolean(siblingData?.enableLink)
        },
      },
    },
  }),
]

export const Content: Block = {
  slug: 'content',
  interfaceName: 'ContentBlock',
  fields: [
    {
      name: 'appearance',
      type: 'select',
      defaultValue: 'default',
      options: [
        { label: 'Columns', value: 'default' },
        { label: 'Large centred statement', value: 'intro' },
        { label: 'Cards with photos ("What we do")', value: 'cards' },
      ],
      admin: {
        description: 'Large centred statement: bold words show in ACM blue.',
      },
    },
    {
      type: 'row',
      admin: { condition: (_data, siblingData) => siblingData?.appearance === 'cards' },
      fields: [
        { name: 'heading', type: 'text', admin: { width: '50%' } },
        { name: 'description', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      name: 'columns',
      type: 'array',
      admin: {
        initCollapsed: true,
      },
      fields: columnFields,
    },
  ],
}
