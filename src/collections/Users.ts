import type { CollectionConfig } from 'payload'

import { authenticated, authenticatedField, isEditor } from '../access'

/**
 * Staff accounts. Editors ("Administração") use /admin; door staff ("Portaria") only log in at
 * /portaria to scan tickets. Door staff can read their own account and nothing else here.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilizador', plural: 'Utilizadores' },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'name', 'role'], group: 'Administração' },
  auth: {
    // The /portaria login page is public, so lock an account for 10 minutes after 5 wrong passwords.
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    // A door shift is long; stay logged in for 16 hours.
    tokenExpiration: 16 * 60 * 60,
  },
  access: {
    admin: ({ req }) => isEditor(req.user),
    read: ({ req }) => (isEditor(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: authenticated,
    update: authenticated,
    delete: authenticated,
    // Lifting a password or code lockout is for editors only.
    unlock: authenticated,
  },
  hooks: {
    beforeChange: [
      // The very first account (created on /admin) is always an editor, so nobody is locked out.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) return { ...data, role: 'admin' }
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nome' },
    {
      name: 'role',
      type: 'select',
      label: 'Perfil',
      required: true,
      defaultValue: 'portaria',
      options: [
        { label: 'Administração (edita o site)', value: 'admin' },
        { label: 'Portaria (só lê ingressos)', value: 'portaria' },
      ],
      access: { update: authenticatedField },
      admin: { description: 'Portaria entra em /portaria para ler os QR dos ingressos e não vê o /admin.' },
    },
  ],
}
