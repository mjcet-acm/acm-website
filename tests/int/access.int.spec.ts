// @vitest-environment node
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { describe, it, beforeAll, afterAll, expect } from 'vitest'

let payload: Payload
const ids: Record<string, number> = {}
const stamp = Date.now()
const email = (role: string) => `${role}-${stamp}@test.invalid`
const password = 'Sturdy-pass-9876!'

async function asUser(role: 'owner' | 'editor' | 'viewer') {
  const { user } = await payload.login({ collection: 'users', data: { email: email(role), password } })
  return user
}

describe('role based access', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    for (const role of ['owner', 'editor', 'viewer'] as const) {
      const u = await payload.create({
        collection: 'users',
        data: { email: email(role), password, name: role, role, active: true },
        overrideAccess: true,
      })
      ids[role] = u.id
    }
  })

  afterAll(async () => {
    for (const id of Object.values(ids)) {
      await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => undefined)
    }
    await payload.delete({
      collection: 'categories',
      where: { title: { like: `rbac-${stamp}` } },
      overrideAccess: true,
    })
  })

  it('lets an editor create content', async () => {
    const user = await asUser('editor')
    const doc = await payload.create({
      collection: 'categories',
      data: { title: `rbac-${stamp}-editor`, slug: `rbac-${stamp}-editor` },
      draft: false,
      user,
      overrideAccess: false,
    })
    expect(doc.id).toBeDefined()
  })

  it('stops a viewer creating content', async () => {
    const user = await asUser('viewer')
    await expect(
      payload.create({
        collection: 'categories',
        data: { title: `rbac-${stamp}-viewer`, slug: `rbac-${stamp}-viewer` },
        draft: false,
        user,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('stops an editor creating users', async () => {
    const user = await asUser('editor')
    await expect(
      payload.create({
        collection: 'users',
        data: { email: `x-${stamp}@test.invalid`, password, role: 'owner' },
        user,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('does not let an editor promote themselves', async () => {
    const user = await asUser('editor')
    await payload
      .update({ collection: 'users', id: ids.editor, data: { role: 'owner' }, user, overrideAccess: false })
      .catch(() => undefined)
    const after = await payload.findByID({ collection: 'users', id: ids.editor, overrideAccess: true })
    expect(after.role).toBe('editor')
  })

  it('shows an editor only their own user record, and an owner everyone', async () => {
    const editor = await asUser('editor')
    const own = await payload.find({ collection: 'users', user: editor, overrideAccess: false })
    expect(own.docs.map((d) => d.id)).toEqual([ids.editor])

    const owner = await asUser('owner')
    const all = await payload.find({ collection: 'users', user: owner, overrideAccess: false, limit: 100 })
    expect(all.docs.length).toBeGreaterThanOrEqual(3)
  })

  it('blocks sign-in for a deactivated account', async () => {
    await payload.update({ collection: 'users', id: ids.viewer, data: { active: false }, overrideAccess: true })
    await expect(
      payload.login({ collection: 'users', data: { email: email('viewer'), password } }),
    ).rejects.toThrow(/deactivated/i)
    await payload.update({ collection: 'users', id: ids.viewer, data: { active: true }, overrideAccess: true })
  })

  it('keeps form submissions away from anonymous visitors', async () => {
    await expect(
      payload.find({ collection: 'form-submissions', overrideAccess: false }),
    ).rejects.toThrow()
  })
})
