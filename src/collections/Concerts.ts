import type { CollectionConfig } from 'payload'

import { editorsOnly, publishedOrAuthenticated } from '../access'
import { selectOptions } from '../lib/constants'
import { demoField, isoDayOnly, seedKeyField, validateUrl } from './fields'

export const Concerts: CollectionConfig = {
  slug: 'concerts',
  labels: { singular: 'Concerto', plural: 'Concertos' },
  admin: {
    useAsTitle: 'venue',
    defaultColumns: ['date', 'city', 'venue', 'type', 'ticketStatus', '_status'],
    group: 'Agenda',
    description: 'Datas públicas. Só as publicadas e a partir de hoje aparecem no site.',
  },
  defaultSort: 'date',
  versions: { drafts: true },
  access: { read: publishedOrAuthenticated, ...editorsOnly },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'date', type: 'date', label: 'Dia', required: true, index: true, admin: { date: isoDayOnly } },
        {
          name: 'time',
          type: 'text',
          label: 'Hora',
          required: true,
          defaultValue: '22:00',
          validate: (v: unknown) => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) || 'Use o formato 22:30.',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', label: 'Cidade', required: true },
        { name: 'venue', type: 'text', label: 'Sala ou recinto', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'type', type: 'select', label: 'Tipo', required: true, defaultValue: 'clube', options: selectOptions.gigTypes },
        { name: 'ticketStatus', type: 'select', label: 'Bilhetes', required: true, defaultValue: 'breve', options: selectOptions.ticketStatus },
      ],
    },
    {
      name: 'ticketUrl',
      type: 'text',
      label: 'Link da bilheteira',
      validate: validateUrl,
      admin: { description: 'Sem link, o botão "Bilhetes" não abre nada e o site avisa que é demonstração.' },
    },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Fotografia' },
    demoField,
    seedKeyField,
  ],
}
