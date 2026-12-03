// @vitest-environment node
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { describe, it, beforeAll, afterAll, expect } from 'vitest'

import { paragraph, richText } from '@/content/lexical'

let payload: Payload
let formId: number
const created: number[] = []

const submit = (ip: string, website = '') =>
  payload.create({
    collection: 'form-submissions',
    data: {
      form: formId,
      submissionData: [
        { field: 'name', value: 'Visitor' },
        { field: 'email', value: 'visitor@example.com' },
        { field: 'message', value: 'Hi' },
        { field: 'website', value: website },
      ],
    },
    req: { headers: new Headers({ 'x-forwarded-for': ip }) },
    overrideAccess: false,
    disableTransaction: true,
  })

describe('public form submissions', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const form = await payload.create({
      collection: 'forms',
      data: {
        title: `int-test-${Date.now()}`,
        fields: [{ blockType: 'text', name: 'name', label: 'Name', required: true }],
        confirmationMessage: richText(paragraph('Thanks.')),
      },
      overrideAccess: true,
    })
    formId = form.id
  })

  afterAll(async () => {
    for (const id of created) {
      await payload.delete({ collection: 'form-submissions', id, overrideAccess: true }).catch(() => undefined)
    }
    await payload.delete({ collection: 'forms', id: formId, overrideAccess: true }).catch(() => undefined)
  })

  it('stores a real submission without the spam-trap field', async () => {
    const doc = await submit('198.51.100.1')
    created.push(doc.id)
    expect(doc.submissionData?.map((f) => f.field)).not.toContain('website')
  })

  it('rejects a submission that filled the spam trap', async () => {
    await expect(submit('198.51.100.2', 'http://spam.example')).rejects.toThrow(/rejected/)
  })

  it('limits one visitor to five messages in ten minutes', async () => {
    const ip = '198.51.100.3'
    for (let i = 0; i < 5; i++) created.push((await submit(ip)).id)
    await expect(submit(ip)).rejects.toThrow(/Too many/)
    // Another visitor is unaffected.
    created.push((await submit('198.51.100.4')).id)
  })
})
