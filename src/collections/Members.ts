import type { CollectionConfig } from 'payload'

import { anyone, editorsOnly } from '../access'
import { seedKeyField } from './fields'

/** Band members and crew, shown in the "A banda" section in `order`. */
export const Members: CollectionConfig = {
  slug: 'members',
  labels: { singular: 'Integrante', plural: 'Integrantes' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role', 'group', 'order'], group: 'Conteúdo' },
  defaultSort: 'order',
  access: { read: anyone, ...editorsOnly },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: 'Nome', required: true },
        { name: 'role', type: 'text', label: 'Função', required: true, admin: { placeholder: 'Vocalista' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'group',
          type: 'select',
          label: 'Grupo',
          required: true,
          defaultValue: 'banda',
          options: [
            { label: 'Banda', value: 'banda' },
            { label: 'Equipa técnica', value: 'tecnica' },
          ],
        },
        { name: 'order', type: 'number', label: 'Ordem', defaultValue: 0 },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto (opcional)' },
    seedKeyField,
  ],
}
