import type { Field } from 'payload'

import { authenticatedField } from '../access'

/** Marks seeded illustrative content. The public site labels it "demo". */
export const demoField: Field = {
  name: 'demo',
  type: 'checkbox',
  label: 'Conteúdo de demonstração',
  defaultValue: false,
  admin: {
    position: 'sidebar',
    description: 'Ligado: o site mostra este item como "demo". Desligue quando o conteúdo for real.',
  },
}

/** Stable key the seed script uses to recognise its own records. Never shown publicly. */
export const seedKeyField: Field = {
  name: 'seedKey',
  type: 'text',
  index: true,
  access: { read: authenticatedField, create: authenticatedField, update: () => false },
  admin: { hidden: true },
}

export const isoDayOnly = {
  pickerAppearance: 'dayOnly',
  displayFormat: 'dd/MM/yyyy',
} as const

export const validateUrl = (value: unknown): true | string => {
  if (value == null || value === '') return true
  try {
    const u = new URL(String(value))
    return u.protocol === 'https:' || u.protocol === 'http:' ? true : 'Use um endereço http(s).'
  } catch {
    return 'Escreva um endereço completo, por exemplo https://…'
  }
}
