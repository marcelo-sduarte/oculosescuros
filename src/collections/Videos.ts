import type { CollectionConfig } from 'payload'

import { editorsOnly, publishedOrAuthenticated } from '../access'
import { demoField, seedKeyField } from './fields'

/** "Ao vivo" sessions. The homepage shows the first three by order. */
export const Videos: CollectionConfig = {
  slug: 'videos',
  labels: { singular: 'Vídeo', plural: 'Vídeos' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'meta', 'order', 'youtubeId', '_status'], group: 'Conteúdo' },
  defaultSort: 'order',
  versions: { drafts: true },
  access: { read: publishedOrAuthenticated, ...editorsOnly },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', label: 'Título', required: true },
        { name: 'meta', type: 'text', label: 'Descrição curta', admin: { placeholder: 'Concerto completo · 52 min' } },
      ],
    },
    { name: 'thumbnail', type: 'upload', relationTo: 'media', label: 'Imagem de capa', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'youtubeId',
          type: 'text',
          label: 'ID do vídeo no YouTube',
          admin: { description: 'Os 11 caracteres depois de "v=". O vídeo só carrega quando o visitante carrega no play.' },
          validate: (v: unknown) => v == null || v === '' || (typeof v === 'string' && /^[\w-]{11}$/.test(v)) || 'O ID tem 11 caracteres, por exemplo dQw4w9WgXcQ.',
        },
        { name: 'order', type: 'number', label: 'Ordem', defaultValue: 0 },
      ],
    },
    demoField,
    seedKeyField,
  ],
}
