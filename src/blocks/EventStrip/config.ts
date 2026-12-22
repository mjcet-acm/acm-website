import type { Block } from 'payload'

export const EventStrip: Block = {
  slug: 'eventStrip',
  interfaceName: 'EventStripBlock',
  labels: { singular: 'Event strip', plural: 'Event strips' },
  fields: [
    { name: 'heading', type: 'text', required: true, defaultValue: 'Recent events' },
    { name: 'intro', type: 'textarea' },
    {
      name: 'show',
      type: 'select',
      required: true,
      defaultValue: 'recent',
      options: [
        { label: 'Upcoming, then recent events (moving strip)', value: 'recent' },
        { label: 'Upcoming events only', value: 'upcoming' },
      ],
      admin: { description: 'Events come from the Events collection; only published ones show.' },
    },
  ],
}
