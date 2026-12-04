/** Booking request (3 steps from round2.js `booking`). Validation and summary only — nothing is sent. */
import { dayState, isBusy } from './availability'
import { fmt, isISODay } from './dates'
import type { BookingWindow, Gig, Hold } from './types'

export type BookingDraft = {
  tipo: string
  data: string
  publico: string
  local: string
  cidade: string
  hora: string
  espaco: string
  nome: string
  email: string
  mensagem: string
  rgpd: boolean
}

export const emptyDraft = (): BookingDraft => ({
  tipo: '', data: '', publico: '', local: '', cidade: '', hora: '22:00', espaco: 'Exterior', nome: '', email: '', mensagem: '', rgpd: false,
})

/** Field order per step; also the order in which the first invalid field gets focus. */
export const STEP_FIELDS: (keyof BookingDraft)[][] = [
  ['tipo', 'data', 'publico'],
  ['local', 'cidade', 'hora', 'espaco'],
  ['nome', 'email', 'mensagem', 'rgpd'],
]
export const STEP_LABELS = ['Evento', 'Local', 'Contacto']

export type BookingErrors = Partial<Record<keyof BookingDraft, string>>
type Ctx = { gigs: Gig[]; holds: Hold[]; window: BookingWindow }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateStep(step: number, d: BookingDraft, ctx: Ctx): BookingErrors {
  const e: BookingErrors = {}
  if (step === 0) {
    if (!d.tipo) e.tipo = 'Escolha uma opção.'
    if (!d.data.trim()) e.data = 'Escolha uma data.'
    else if (!isISODay(d.data) || d.data < ctx.window.min || d.data > ctx.window.max)
      e.data = `Escolha um dia entre ${fmt.long(ctx.window.min)} e ${fmt.long(ctx.window.max)}.`
    else if (isBusy(dayState(d.data, ctx.gigs, ctx.holds)))
      e.data = 'Esta data já está ocupada. Escolha outra ou indique alternativas na mensagem.'
    if (!d.publico) e.publico = 'Escolha um intervalo.'
  } else if (step === 1) {
    if (!d.local.trim()) e.local = 'Diga-nos o nome do espaço.'
    if (!d.cidade.trim()) e.cidade = 'Indique a cidade.'
  } else if (step === 2) {
    if (!d.nome.trim()) e.nome = 'Escreva o seu nome.'
    if (!d.email.trim()) e.email = 'Escreva o seu email.'
    else if (!EMAIL.test(d.email.trim())) e.email = 'Escreva um email válido, por exemplo nome@dominio.pt.'
    if (!d.rgpd) e.rgpd = 'Precisamos da sua autorização para responder.'
  }
  return e
}

export function firstInvalid(step: number, errors: BookingErrors): keyof BookingDraft | null {
  return STEP_FIELDS[step].find((f) => errors[f]) ?? null
}

export function summaryRows(d: BookingDraft): [string, string][] {
  const rows: [string, string][] = [
    ['Evento', d.tipo],
    ['Data', d.data && isISODay(d.data) ? `${fmt.long(d.data)}${d.hora ? ` · ${d.hora}` : ''}` : ''],
    ['Local', [d.local, d.cidade].map((s) => s.trim()).filter(Boolean).join(', ')],
    ['Público', d.publico],
    ['Contacto', [d.nome, d.email].map((s) => s.trim()).filter(Boolean).join(' · ')],
  ]
  return rows.filter(([, v]) => Boolean(v))
}

/**
 * A mailto: link that opens the visitor's own email app with the request filled in.
 * Only offered when the band has set a booking email in the CMS.
 */
export function bookingMailto(to: string, d: BookingDraft, bandName: string): string {
  const subject = `Pedido de data · ${bandName}${d.data ? ` · ${d.data}` : ''}`
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(requestLines(d).join('\n'))}`
}

function requestLines(d: BookingDraft): string[] {
  return [
    ...summaryRows(d).map(([k, v]) => `${k}: ${v}`),
    d.espaco ? `Espaço: ${d.espaco}` : '',
    d.mensagem.trim() ? `\n${d.mensagem.trim()}` : '',
  ].filter(Boolean)
}

/** Digits only, for wa.me and tel: links ("+351 927 408 400" → "351927408400"). */
export const phoneDigits = (phone: string) => phone.replace(/\D/g, '')

/** "+351 927 408 400" → "tel:+351927408400". */
export const telHref = (phone: string) => `tel:+${phoneDigits(phone)}`

/**
 * A WhatsApp link (wa.me) that opens a chat with the band's booking number, the request filled in.
 * Like the mailto link, nothing is sent until the visitor presses send in WhatsApp.
 */
export function bookingWhatsApp(phone: string, d: BookingDraft, bandName: string): string {
  const text = [`Olá! Pedido de data para ${bandName}:`, '', ...requestLines(d)].join('\n')
  return `https://wa.me/${phoneDigits(phone)}?text=${encodeURIComponent(text)}`
}
