import type { CollectionConfig } from 'payload'

import { anyone, authenticatedField, editorsOnly } from '../access'
import { selectOptions } from '../lib/constants'
import { demoField, isoDayOnly, seedKeyField } from './fields'

/**
 * Days that are not free but have no public concert (pre-bookings, private events).
 * The public site only sees the day and its state; the internal note is editors-only.
 */
export const Availability: CollectionConfig = {
  slug: 'availability',
  labels: { singular: 'Dia reservado', plural: 'Dias reservados' },
  admin: {
    useAsTitle: 'date',
    defaultColumns: ['date', 'state', 'demo'],
    group: 'Agenda',
    description: 'Dias pré-reservados ou ocupados sem concerto público. Dias com concerto já contam como ocupados.',
  },
  defaultSort: 'date',
  access: { read: anyone, ...editorsOnly },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'date', type: 'date', label: 'Dia', required: true, unique: true, admin: { date: isoDayOnly } },
        { name: 'state', type: 'select', label: 'Estado', required: true, defaultValue: 'pre', options: selectOptions.holdStates },
      ],
    },
    {
      name: 'internalNote',
      type: 'textarea',
      label: 'Nota interna',
      access: { read: authenticatedField },
      admin: { description: 'Só visível no painel. Nunca aparece no site.' },
    },
    demoField,
    seedKeyField,
  ],
}
