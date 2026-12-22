import type { Footer } from '@/payload-types'

// The footer's contact details as they were hardcoded before they moved into the Footer global.
// Seeded into the global by a migration, and shown when the database is unavailable.
export const footerFallback: Pick<Footer, 'address' | 'email' | 'socialLinks'> = {
  address:
    'Mount Pleasant, 8-2-249 to 267, Road No. 3, Banjara Hills, Hyderabad, Telangana 500034',
  email: 'acm@mjcollege.ac.in',
  socialLinks: [
    {
      platform: 'instagram',
      url: 'https://www.instagram.com/mjcet_acm/',
      label: 'Instagram',
      description: 'Follow @mjcet_acm on Instagram.',
    },
    {
      platform: 'linkedin',
      url: 'https://www.linkedin.com/company/acmmjcet',
      label: 'LinkedIn',
      description: 'Follow ACM MJCET on LinkedIn.',
    },
    {
      platform: 'github',
      url: 'https://github.com/mjcet-acm',
      label: 'GitHub',
      description: 'The chapter organisation on GitHub.',
    },
    {
      platform: 'email',
      url: 'mailto:acm@mjcollege.ac.in',
      label: 'Email',
      description: 'Write to acm@mjcollege.ac.in.',
    },
  ],
}
