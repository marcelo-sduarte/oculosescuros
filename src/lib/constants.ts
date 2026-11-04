/** Vocabulary shared by the CMS schema and the public site. */

export const GIG_TYPES = {
  clube: 'Sala',
  festival: 'Festival',
  rua: 'Rua',
  privado: 'Privado',
} as const
export type GigType = keyof typeof GIG_TYPES

/** Filters shown above the agenda (prototype 09: Todos · Salas · Festivais · Rua). */
export const AGENDA_FILTERS: { value: 'todos' | GigType; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'clube', label: 'Salas' },
  { value: 'festival', label: 'Festivais' },
  { value: 'rua', label: 'Rua' },
]

export const TICKET_STATUS = {
  bilhetes: { label: 'Bilhetes', cta: true },
  poucos: { label: 'Últimos bilhetes', cta: true },
  esgotado: { label: 'Esgotado', cta: false },
  livre: { label: 'Entrada livre', cta: false },
  breve: { label: 'Em breve', cta: false },
} as const
export type TicketStatus = keyof typeof TICKET_STATUS

/** Days blocked without a public concert. */
export const HOLD_STATES = {
  pre: 'Pré-reservado',
  ocupado: 'Ocupado',
} as const
export type HoldState = keyof typeof HOLD_STATES

export const EVENT_TYPES = ['Festival', 'Sala ou clube', 'Casamento', 'Empresa', 'Festa popular', 'Outro'] as const

export const AUDIENCE_SIZES = ['Até 150 pessoas', '150–500', '500–2000', 'Mais de 2000'] as const

export const RELEASE_KINDS = ['EP', 'Single', 'Álbum'] as const

/** "Today" and calendar maths use the band's local time. */
export const SITE_TIMEZONE = 'Europe/Lisbon'

const options = (record: Record<string, string | { label: string }>) =>
  Object.entries(record).map(([value, v]) => ({ value, label: typeof v === 'string' ? v : v.label }))
export const selectOptions = {
  gigTypes: options(GIG_TYPES),
  ticketStatus: options(TICKET_STATUS),
  holdStates: options(HOLD_STATES),
  eventTypes: EVENT_TYPES.map((t) => ({ value: t, label: t })),
  releaseKinds: RELEASE_KINDS.map((t) => ({ value: t, label: t })),
}
