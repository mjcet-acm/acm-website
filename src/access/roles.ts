import type { Access, FieldAccess } from 'payload'

import type { User } from '@/payload-types'

export type Role = NonNullable<User['role']>

const hasRole =
  (...roles: Role[]) =>
  (user: unknown): boolean => {
    const role = (user as User | null | undefined)?.role
    return Boolean(role && roles.includes(role))
  }

export const isOwnerUser = hasRole('owner')
export const isEditorUser = hasRole('owner', 'editor')
export const isStaffUser = hasRole('owner', 'editor', 'viewer')

export const isOwner: Access = ({ req: { user } }) => isOwnerUser(user)
export const isEditor: Access = ({ req: { user } }) => isEditorUser(user)
export const isStaff: Access = ({ req: { user } }) => isStaffUser(user)

export const canAccessAdmin = ({ req: { user } }: { req: { user: unknown } }): boolean =>
  isStaffUser(user)

export const isOwnerField: FieldAccess = ({ req: { user } }) => isOwnerUser(user)

// Lets the very first account (created from the empty admin screen) become the owner.
// Once any user exists, only owners may set a role or the active flag.
export const ownerOrFirstUser: FieldAccess = async ({ req }) => {
  if (isOwnerUser(req.user)) return true
  if (req.user) return false
  const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
  return totalDocs === 0
}

export const ownerOrSelf: Access = ({ req: { user } }) => {
  if (isOwnerUser(user)) return true
  if (user) return { id: { equals: user.id } }
  return false
}
