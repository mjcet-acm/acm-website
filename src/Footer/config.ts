import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      admin: {
        description: 'Leave empty to repeat the header menu.',
        initCollapsed: true,
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 6,
    },
    {
      name: 'address',
      type: 'textarea',
      admin: { description: 'Postal address shown in the footer.' },
    },
    {
      name: 'email',
      type: 'email',
      admin: { description: 'Chapter email address shown in the footer.' },
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social and community links',
      admin: {
        description:
          'Shown as icons in the footer and as cards in the "Community links" block (Contact page).',
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              defaultValue: 'website',
              options: [
                { label: 'Instagram', value: 'instagram' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'GitHub', value: 'github' },
                { label: 'X / Twitter', value: 'x' },
                { label: 'Email', value: 'email' },
                { label: 'Other website', value: 'website' },
              ],
              admin: { width: '30%' },
            },
            {
              name: 'url',
              type: 'text',
              required: true,
              admin: { width: '70%', description: 'Full link, e.g. https://… or mailto:…' },
            },
          ],
        },
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: { description: 'e.g. Instagram' },
        },
        {
          name: 'description',
          type: 'text',
          admin: { description: 'One short line for the community card.' },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
