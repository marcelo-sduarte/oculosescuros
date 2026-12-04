import type { GlobalConfig } from 'payload'

import { anyone, authenticated, authenticatedField } from '../access'
import { isoDayOnly, validateUrl } from '../collections/fields'
import { selectOptions } from '../lib/constants'

/** Homepage texts, images, contacts and social links. Public read: nothing secret lives here. */
export const Site: GlobalConfig = {
  slug: 'site',
  label: 'Site',
  admin: { group: 'Conteúdo' },
  access: { read: anyone, update: authenticated },
  fields: [
    {
      name: 'demoNotices',
      type: 'checkbox',
      label: 'Mostrar avisos de demonstração',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Liga as etiquetas "demo" da agenda, da disponibilidade e do pedido de data. Desligue quando tudo for real.',
      },
    },
    {
      name: 'seededAt',
      type: 'date',
      access: { read: authenticatedField, update: () => false },
      admin: { hidden: true },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Palco',
          fields: [
            { name: 'bandName', type: 'text', label: 'Nome da banda', required: true, defaultValue: 'Óculos Escuros', admin: { description: 'Cada palavra fica numa linha do letreiro.' } },
            { name: 'season', type: 'text', label: 'Temporada', admin: { placeholder: '2026/27' } },
            { name: 'heroLede', type: 'textarea', label: 'Frase de abertura' },
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Fotografia do palco' },
          ],
        },
        {
          label: 'Agenda e vídeo',
          fields: [
            { name: 'agendaNote', type: 'textarea', label: 'Nota da agenda' },
            { name: 'videoNote', type: 'textarea', label: 'Nota da secção Ao vivo' },
          ],
        },
        {
          label: 'Contratar',
          fields: [
            { name: 'hireTitle', type: 'textarea', label: 'Título', defaultValue: 'Tem uma data\nem mente?', admin: { description: 'Cada linha fica numa linha do título.' } },
            { name: 'hireImage', type: 'upload', relationTo: 'media', label: 'Fotografia de fundo' },
            {
              name: 'bookingWindowEnd',
              type: 'date',
              label: 'Aceitar pedidos até',
              admin: { date: isoDayOnly, description: 'Último dia que se pode escolher no verificador e no pedido.' },
            },
            {
              name: 'formats',
              type: 'array',
              label: 'Formatos',
              labels: { singular: 'Formato', plural: 'Formatos' },
              maxRows: 3,
              fields: [
                { name: 'title', type: 'text', label: 'Título', required: true },
                { name: 'description', type: 'text', label: 'Descrição' },
                { name: 'eventType', type: 'select', label: 'Tipo de evento no pedido', options: selectOptions.eventTypes },
              ],
            },
            {
              type: 'collapsible',
              label: 'Janela do pedido de data',
              fields: [
                { name: 'bookingIntro', type: 'textarea', label: 'Texto lateral' },
                { name: 'bookingImage', type: 'upload', relationTo: 'media', label: 'Fotografia lateral' },
              ],
            },
          ],
        },
        {
          label: 'Contactos e redes',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'bookingEmail', type: 'email', label: 'Email de booking', admin: { description: 'Sem email, o pedido de data fica em modo demonstração.' } },
                { name: 'pressEmail', type: 'email', label: 'Email de imprensa' },
              ],
            },
            {
              name: 'bookingPhone',
              type: 'text',
              label: 'Telefone / WhatsApp de booking',
              admin: { placeholder: '+351 927 408 400', description: 'Com indicativo do país. O pedido de data pode ser enviado por WhatsApp para este número.' },
              validate: (v: unknown) =>
                v == null || v === '' || (typeof v === 'string' && /^\+?[\d\s().-]{8,20}$/.test(v) && v.replace(/\D/g, '').length >= 9) || 'Escreva o número com indicativo, por exemplo +351 927 408 400.',
            },
            {
              name: 'socials',
              type: 'array',
              label: 'Redes',
              labels: { singular: 'Rede', plural: 'Redes' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', label: 'Texto', required: true, admin: { placeholder: 'Instagram @axeoculosescuros' } },
                    { name: 'url', type: 'text', label: 'Link', required: true, validate: validateUrl },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
