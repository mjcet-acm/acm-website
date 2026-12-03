import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { contactForm, contactPage } from '../content/contact'
import { homePage } from '../content/home'

// Content only, no schema change. Writes the first home page, contact form and contact page
// so officers can edit them in /admin. Skips anything that already exists, so it never
// overwrites an officer's edits.
const context = { disableRevalidate: true }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const existing = async (slug: string) =>
    (
      await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        limit: 1,
        draft: true,
        req,
        overrideAccess: true,
      })
    ).totalDocs > 0

  if (!(await existing('home'))) {
    await payload.create({ collection: 'pages', data: homePage, req, context, overrideAccess: true })
  }

  if (!(await existing('contact'))) {
    const forms = await payload.find({
      collection: 'forms',
      where: { title: { equals: contactForm.title } },
      limit: 1,
      req,
      overrideAccess: true,
    })
    const form =
      forms.docs[0] ??
      (await payload.create({ collection: 'forms', data: contactForm, req, context, overrideAccess: true }))
    await payload.create({
      collection: 'pages',
      data: contactPage(form.id),
      req,
      context,
      overrideAccess: true,
    })
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({
    collection: 'pages',
    where: { slug: { in: ['home', 'contact'] } },
    req,
    context,
    overrideAccess: true,
  })
  await payload.delete({
    collection: 'forms',
    where: { title: { equals: contactForm.title } },
    req,
    context,
    overrideAccess: true,
  })
}
