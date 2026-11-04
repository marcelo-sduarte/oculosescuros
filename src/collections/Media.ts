import path from 'path'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { anyone, editorsOnly } from '../access'
import { seedKeyField, validateUrl } from './fields'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagem', plural: 'Imagens' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['filename', 'title', 'illustrative', 'author', 'license'],
    group: 'Conteúdo',
  },
  access: { read: anyone, ...editorsOnly },
  upload: {
    // Local uploads folder (ignored by git). PAYLOAD_MEDIA_DIR lets tests use a temporary folder.
    staticDir: process.env.PAYLOAD_MEDIA_DIR || path.resolve(dirname, '../../media'),
    mimeTypes: ['image/*'],
    imageSizes: [{ name: 'card', width: 1000 }],
    adminThumbnail: 'card',
  },
  fields: [
    { name: 'title', type: 'text', label: 'Nome curto', required: true, admin: { description: 'Usado na lista de créditos do rodapé.' } },
    {
      name: 'alt',
      type: 'text',
      label: 'Texto alternativo',
      admin: { description: 'Descreva a imagem. Deixe vazio só se for decorativa.' },
    },
    {
      name: 'illustrative',
      type: 'checkbox',
      label: 'Foto ilustrativa (não é a banda)',
      defaultValue: false,
      admin: { description: 'Ligado: o site mostra "Foto ilustrativa · não é a banda".' },
    },
    {
      type: 'row',
      fields: [
        { name: 'author', type: 'text', label: 'Autor' },
        { name: 'license', type: 'text', label: 'Licença', admin: { placeholder: 'CC BY-SA 4.0' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'licenseUrl', type: 'text', label: 'Link da licença', validate: validateUrl },
        { name: 'sourceUrl', type: 'text', label: 'Página de origem', validate: validateUrl },
      ],
    },
    seedKeyField,
  ],
}
