import type { CollectionConfig } from 'payload'

import { authenticated } from '../access'

/**
 * Show tickets with a QR code. Only the SHA-256 of each QR's secret is stored, never the secret,
 * so this list cannot be used to print new tickets. Check-ins happen at /portaria.
 */
export const Tickets: CollectionConfig = {
  slug: 'tickets',
  labels: { singular: 'Ingresso', plural: 'Ingressos' },
  admin: {
    useAsTitle: 'number',
    defaultColumns: ['number', 'checkedInAt', 'checkedInBy'],
    group: 'Entrada',
    description: 'Ingressos com QR. Para anular uma entrada lida por engano, apague "Entrada às" e guarde.',
    listSearchableFields: ['number'],
    pagination: { defaultLimit: 50 },
  },
  defaultSort: 'number',
  access: { read: authenticated, create: authenticated, update: authenticated, delete: authenticated },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'number', type: 'text', label: 'Número', required: true, index: true },
        { name: 'eventId', type: 'text', label: 'Evento', required: true, index: true, admin: { readOnly: true } },
      ],
    },
    {
      name: 'sha256',
      type: 'text',
      label: 'Impressão do QR (SHA-256)',
      required: true,
      unique: true,
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'checkedInAt',
          type: 'date',
          label: 'Entrada às',
          admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm:ss' } },
        },
        { name: 'checkedInBy', type: 'relationship', relationTo: 'users', label: 'Lido por' },
      ],
    },
  ],
}
