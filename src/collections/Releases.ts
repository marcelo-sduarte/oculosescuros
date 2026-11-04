import type { CollectionConfig } from 'payload'

import { editorsOnly, publishedOrAuthenticated } from '../access'
import { selectOptions } from '../lib/constants'
import { demoField, isoDayOnly, seedKeyField, validateUrl } from './fields'

/** Music. The homepage shows the most recent published release. */
export const Releases: CollectionConfig = {
  slug: 'releases',
  labels: { singular: 'Lançamento', plural: 'Música' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'kind', 'releaseDate', '_status'], group: 'Conteúdo' },
  defaultSort: '-releaseDate',
  versions: { drafts: true },
  access: { read: publishedOrAuthenticated, ...editorsOnly },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', label: 'Título', required: true },
        { name: 'kind', type: 'select', label: 'Formato', required: true, defaultValue: 'EP', options: selectOptions.releaseKinds },
        { name: 'releaseDate', type: 'date', label: 'Data de lançamento', admin: { date: isoDayOnly } },
      ],
    },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Capa' },
    {
      name: 'tracks',
      type: 'array',
      label: 'Faixas',
      labels: { singular: 'Faixa', plural: 'Faixas' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', label: 'Título', required: true },
            {
              name: 'duration',
              type: 'text',
              label: 'Duração',
              admin: { placeholder: '3:41' },
              validate: (v: unknown) => v == null || v === '' || (typeof v === 'string' && /^\d{1,2}:[0-5]\d$/.test(v)) || 'Use o formato 3:41.',
            },
          ],
        },
      ],
    },
    {
      name: 'links',
      type: 'array',
      label: 'Onde ouvir',
      labels: { singular: 'Plataforma', plural: 'Plataformas' },
      admin: { description: 'Sem link, a plataforma aparece só como texto.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'Plataforma', required: true, admin: { placeholder: 'Spotify' } },
            { name: 'url', type: 'text', label: 'Link', validate: validateUrl },
          ],
        },
      ],
    },
    demoField,
    seedKeyField,
  ],
}
