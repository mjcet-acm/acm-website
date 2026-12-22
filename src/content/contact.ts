import type { RequiredDataFromCollectionSlug } from 'payload'

import { heading, paragraph, richText } from './lexical'

export const CHAPTER_EMAIL = 'acm@mjcollege.ac.in'

// First version of the contact form and page, written to the database by a migration.
// After that, officers edit both in /admin. Do not change `contactPage`: the redesign migration
// replaces a contact page only while it still matches it exactly.
export const contactForm: RequiredDataFromCollectionSlug<'forms'> = {
  title: 'Contact',
  submitButtonLabel: 'Send message',
  confirmationType: 'message',
  confirmationMessage: richText(
    heading('Thanks, your message is on its way.', 'h3'),
    paragraph(`A chapter officer will reply by email. You can also write to ${CHAPTER_EMAIL}.`),
  ),
  fields: [
    { blockType: 'text', name: 'name', label: 'Your name', required: true, width: 50 },
    { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
    { blockType: 'text', name: 'subject', label: 'Subject', required: false, width: 100 },
    { blockType: 'textarea', name: 'message', label: 'Message', required: true, width: 100 },
  ],
  emails: [
    {
      emailTo: CHAPTER_EMAIL,
      replyTo: '{{email}}',
      subject: 'Website message from {{name}}',
      message: richText(
        paragraph('A visitor sent a message through the contact form on mjcet.acm.org.'),
        paragraph('{{*:table}}'),
        paragraph('Reply to this email to answer them directly.'),
      ),
    },
  ],
}

export const contactPage = (formId: number): RequiredDataFromCollectionSlug<'pages'> => ({
  slug: 'contact',
  _status: 'published',
  title: 'Contact',
  hero: {
    type: 'lowImpact',
    richText: richText(
      heading('Contact MJCET ACM', 'h1'),
      paragraph(
        'Questions about events, membership, workshops or working with the chapter? Send us a message and an officer will get back to you.',
      ),
    ),
  },
  layout: [
    {
      blockType: 'content',
      blockName: 'Where to find us',
      columns: [
        {
          size: 'half',
          richText: richText(
            heading('Chapter address', 'h3'),
            paragraph(
              'Muffakham Jah College of Engineering & Technology',
              'Mount Pleasant, 8-2-249 to 267, Road No. 3, Banjara Hills',
              'Hyderabad, Telangana 500034, India',
            ),
          ),
        },
        {
          size: 'half',
          richText: richText(
            heading('Email and social', 'h3'),
            paragraph(`Email: ${CHAPTER_EMAIL}`, 'Instagram: @mjcet_acm', 'LinkedIn: ACM MJCET'),
          ),
        },
      ],
    },
    {
      blockType: 'formBlock',
      blockName: 'Contact form',
      form: formId,
      enableIntro: true,
      introContent: richText(heading('Send us a message', 'h2')),
    },
  ],
  meta: {
    title: 'Contact | MJCET ACM Student Chapter',
    description:
      'Contact the ACM Student Chapter at Muffakham Jah College of Engineering and Technology (MJCET), Hyderabad.',
  },
})
