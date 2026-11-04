/** "Is this day free?" — the date check in Contratar and the hint in the booking form (holofote-family.js). */
import { fmt, isISODay } from './dates'
import type { BookingWindow, Gig, Hold } from './types'

export type DayState = 'gig' | 'ocupado' | 'pre' | 'livre'

export function dayState(day: string, gigs: Gig[], holds: Hold[]): DayState {
  if (gigs.some((g) => g.date === day)) return 'gig'
  return holds.find((h) => h.date === day)?.state ?? 'livre'
}

export const isBusy = (s: DayState) => s === 'gig' || s === 'ocupado'

export type DateCheck =
  | { ok: false; reason: 'empty' | 'invalid' | 'range'; message: string }
  | { ok: true; state: DayState; message: string; canRequest: boolean }

export function windowMessage(w: BookingWindow): string {
  return `Escolha um dia entre ${fmt.long(w.min)} e ${fmt.long(w.max)}.`
}

/** Result of the on-page availability check. `demo` adds the "(demo)" marker to "Livre". */
export function checkDate(day: string, ctx: { gigs: Gig[]; holds: Hold[]; window: BookingWindow; demo: boolean }): DateCheck {
  if (!day) return { ok: false, reason: 'empty', message: windowMessage(ctx.window) }
  if (!isISODay(day)) return { ok: false, reason: 'invalid', message: windowMessage(ctx.window) }
  if (day < ctx.window.min || day > ctx.window.max) return { ok: false, reason: 'range', message: windowMessage(ctx.window) }
  const state = dayState(day, ctx.gigs, ctx.holds)
  const free = ctx.demo ? 'Livre (demo)' : 'Livre'
  let message: string
  if (state === 'gig') {
    const g = ctx.gigs.find((x) => x.date === day)!
    message = `Ocupado: concerto em ${g.city} (${g.venue}). Escolha outro dia.`
  } else if (state === 'ocupado') message = `Ocupado: ${fmt.long(day)}. Escolha outro dia.`
  else if (state === 'pre') message = `Pré-reservado: ${fmt.long(day)}. Pode pedir e ficar em lista de espera.`
  else message = `${free}: ${fmt.long(day)}.`
  return { ok: true, state, message, canRequest: !isBusy(state) }
}

/** Short hint under the date field of the booking form. */
export function dateHint(day: string, ctx: { gigs: Gig[]; holds: Hold[]; demo: boolean }): { tone: '' | 'free' | 'pre' | 'busy'; text: string } {
  const avail = ctx.demo ? 'Disponibilidade demo' : 'Disponibilidade'
  if (!day || !isISODay(day)) return { tone: '', text: `${avail}: datas com concerto aparecem ocupadas.` }
  const s = dayState(day, ctx.gigs, ctx.holds)
  if (isBusy(s)) return { tone: 'busy', text: `Ocupado: já há ${s === 'gig' ? 'concerto' : 'compromisso'} a ${fmt.long(day)}.` }
  if (s === 'pre') return { tone: 'pre', text: 'Pré-reservado: pode ficar em lista de espera.' }
  return { tone: 'free', text: `${ctx.demo ? 'Livre (demo)' : 'Livre'}: ${fmt.long(day)}.` }
}

/** Default day for the check: the first upcoming pre-booked day (shows the waiting-list state, as in the prototype). */
export function defaultCheckDay(holds: Hold[], w: BookingWindow): string {
  return holds.find((h) => h.state === 'pre' && h.date >= w.min && h.date <= w.max)?.date ?? ''
}
