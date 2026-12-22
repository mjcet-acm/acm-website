import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: 'Type',
      options: [
        {
          label: 'None',
          value: 'none',
        },
        {
          label: 'Home (ACM lettering)',
          value: 'home',
        },
        {
          label: 'High Impact',
          value: 'highImpact',
        },
        {
          label: 'Medium Impact',
          value: 'mediumImpact',
        },
        {
          label: 'Low Impact',
          value: 'lowImpact',
        },
      ],
      required: true,
    },
    {
      name: 'richText',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
    },
    linkGroup({
      overrides: {
        maxRows: 2,
      },
    }),
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) =>
          ['highImpact', 'mediumImpact', 'lowImpact', 'home'].includes(type),
        description:
          'Background photo, at least 1600 px wide. Optional for Home and Low Impact: without one they use the chapter banner.',
      },
      relationTo: 'media',
      validate: (value: unknown, { siblingData }: { siblingData: { type?: string } }) =>
        Boolean(value) || !['highImpact', 'mediumImpact'].includes(siblingData?.type ?? '')
          ? true
          : 'A photo is required for this hero type.',
    },
    {
      name: 'letterPhotos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Photos inside the ACM letters',
      admin: {
        condition: (_, { type } = {}) => type === 'home',
        description:
          'Shown in turn inside the large A, C and M. Landscape photos, at least 1200 px wide. Leave empty to use the background photo.',
      },
    },
  ],
  label: false,
}
