import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { isEditor } from '../../access/roles'
import { editorOrPublished } from '../../access/editorOrPublished'
import { defaultLexical } from '@/fields/defaultLexical'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDeleteEvent, revalidateEvent } from './hooks/revalidateEvent'

export const Events: CollectionConfig<'events'> = {
  slug: 'events',
  access: {
    create: isEditor,
    delete: isEditor,
    read: editorOrPublished,
    update: isEditor,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    eventType: true,
    startDate: true,
    venue: true,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'eventType', 'startDate', '_status'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'events',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'events',
        req,
      }),
  },
  versions: {
    drafts: true,
  },
  hooks: {
    afterChange: [revalidateEvent],
    afterDelete: [revalidateDeleteEvent],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'eventType',
          type: 'select',
          required: true,
          defaultValue: 'workshop',
          options: [
            { label: 'Workshop', value: 'workshop' },
            { label: 'Hackathon', value: 'hackathon' },
            { label: 'Contest', value: 'contest' },
            { label: 'Tech Talk / Webinar', value: 'webinar' },
            { label: 'Flagship Symposium', value: 'symposium' },
          ],
          admin: {
            width: '50%',
          },
        },
        {
          name: 'locationType',
          type: 'select',
          defaultValue: 'in-person',
          options: [
            { label: 'In-Person', value: 'in-person' },
            { label: 'Online', value: 'online' },
            { label: 'Hybrid', value: 'hybrid' },
          ],
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          required: true,
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
            },
            width: '50%',
          },
        },
        {
          name: 'endDate',
          type: 'date',
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
            },
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'venue',
      type: 'text',
      label: 'Venue / Platform',
      admin: {
        placeholder: 'e.g., Ghulam Ahmed Hall, MJCET / Google Meet',
      },
    },
    {
      name: 'bannerImage',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Short Summary (Card Preview)',
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      editor: defaultLexical,
      label: 'Event Details & Agenda',
    },
    {
      name: 'photos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Photos from the event',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        description: 'Shown on the event page and on the Gallery page. Give each photo a short alt text.',
      },
    },
    {
      name: 'registrationForm',
      type: 'relationship',
      relationTo: 'forms',
      label: 'Native Registration Form (Built with Form Builder)',
      admin: {
        position: 'sidebar',
        description: 'Select a form created in Form Builder to enable direct on-site registration.',
      },
    },
  ],
}
