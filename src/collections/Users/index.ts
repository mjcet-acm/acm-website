import { APIError, type CollectionConfig } from 'payload'

import { canAccessAdmin, isOwner, isOwnerField, ownerOrFirstUser, ownerOrSelf } from '../../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: canAccessAdmin,
    create: isOwner,
    delete: isOwner,
    read: ownerOrSelf,
    update: ownerOrSelf,
  },
  admin: {
    defaultColumns: ['name', 'email', 'role', 'active'],
    useAsTitle: 'name',
    group: 'Team Access',
    description:
      'Owners invite officers, change roles and deactivate people who leave. Nobody needs the hosting control panel.',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 8,
    useSessions: true,
    forgotPassword: {
      generateEmailSubject: () => 'Reset your MJCET ACM admin password',
    },
  },
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if ((user as { active?: boolean }).active === false) {
          throw new APIError('This account has been deactivated. Ask a chapter owner.', 403, undefined, true)
        }
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: async ({ req }) => {
        if (!req?.payload) return 'editor'
        const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
        return totalDocs === 0 ? 'owner' : 'editor'
      },
      saveToJWT: true,
      options: [
        { label: 'Owner (users, settings, everything)', value: 'owner' },
        { label: 'Editor (publish and edit content)', value: 'editor' },
        { label: 'Viewer (read only, can see drafts)', value: 'viewer' },
      ],
      access: {
        create: ownerOrFirstUser,
        update: isOwnerField,
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      label: 'Active',
      saveToJWT: true,
      admin: {
        description: 'Untick when an officer leaves. They can no longer sign in.',
        position: 'sidebar',
      },
      access: {
        create: isOwnerField,
        update: isOwnerField,
      },
    },
  ],
  timestamps: true,
}
