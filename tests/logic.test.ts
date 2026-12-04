/** Calendar, availability, booking and .ics rules ported from the Ribalta prototype. */
import { describe, expect, it } from 'vitest'

import { clampMonth, filterGigs, groupByMonth, monthCells, monthRange, shiftMonth, upcoming } from '@/lib/agenda'
import { checkDate, dateHint, defaultCheckDay } from '@/lib/availability'
import { bookingMailto, bookingWhatsApp, emptyDraft, firstInvalid, summaryRows, telHref, validateStep } from '@/lib/booking'
import { dayInZone, fmt, isISODay } from '@/lib/dates'
import { gigICS } from '@/lib/ics'
import { spotifyEmbedUrl } from '@/lib/spotify'
import { bookingWindow } from '@/lib/map'
import type { Gig, Hold } from '@/lib/types'
import { demoConcerts, demoHolds } from '@/seed/demo-data'

const gigs: Gig[] = demoConcerts.map((c) => ({
  id: c.key, date: c.date, time: c.time, city: c.city, venue: c.venue, type: c.type,
  status: c.ticketStatus, ticketUrl: null, photo: null, demo: true,
}))
const holds: Hold[] = demoHolds.map(({ date, state }) => ({ date, state }))
const today = '2026-10-29'
const window = bookingWindow(today, '2027-12-31T12:00:00.000Z')

describe('dates', () => {
  it('formats Portuguese day labels', () => {
    expect(fmt.long('2026-11-14')).toBe('sáb, 14 de novembro de 2026')
    expect(`${fmt.day('2027-02-06')} ${fmt.mon('2027-02-06')} · ${fmt.wd('2027-02-06')}`).toBe('06 fev · sáb')
  })
  it('rejects impossible days', () => {
    expect(isISODay('2027-02-29')).toBe(false)
    expect(isISODay('2028-02-29')).toBe(true)
    expect(isISODay('14/11/2026')).toBe(false)
  })
  it('reads Payload instants as the Lisbon calendar day', () => {
    expect(dayInZone('2026-11-14T12:00:00.000Z')).toBe('2026-11-14')
    // midnight in Lisbon summer time is 23:00 UTC the day before
    expect(dayInZone('2027-06-30T23:00:00.000Z')).toBe('2027-07-01')
  })
})

describe('agenda', () => {
  it('drops past gigs and sorts by date and time', () => {
    const list = upcoming([...gigs].reverse(), '2026-12-06')
    expect(list.map((g) => g.id)).toEqual(['g4', 'g5', 'g6', 'g7', 'g8'])
  })
  it('groups by month with prototype labels', () => {
    const groups = groupByMonth(gigs)
    expect(groups.map((g) => `${g.label}:${g.gigs.length}`)).toEqual([
      'novembro 2026:2', 'dezembro 2026:2', 'janeiro 2027:1', 'fevereiro 2027:2', 'março 2027:1',
    ])
  })
  it('filters by type (Salas = clube)', () => {
    expect(filterGigs(gigs, 'clube').map((g) => g.city)).toEqual(['Lisboa', 'Madrid', 'Coimbra'])
    expect(filterGigs(gigs, 'todos')).toHaveLength(8)
  })
  it('browses from the first to the last month with a gig or reserved day', () => {
    const r = monthRange(gigs, holds, today)
    expect(r).toEqual({ min: { y: 2026, m: 10 }, max: { y: 2027, m: 3 } })
    expect(clampMonth(shiftMonth(r.min, -1), r)).toEqual(r.min)
    expect(clampMonth(shiftMonth(r.max, 5), r)).toEqual(r.max)
    expect(monthRange([], [], today)).toEqual({ min: { y: 2026, m: 9 }, max: { y: 2026, m: 9 } })
  })
  it('builds a Monday-first month grid with gigs and holds', () => {
    const cells = monthCells({ y: 2026, m: 10 }, gigs, holds) // novembro 2026 começa a um domingo
    const pads = cells.filter((c) => c.kind === 'pad')
    const days = cells.filter((c) => c.kind === 'day')
    expect(pads).toHaveLength(6)
    expect(days).toHaveLength(30)
    const byDate = Object.fromEntries(days.map((c) => [c.kind === 'day' ? c.date : '', c]))
    expect(byDate['2026-11-14']).toMatchObject({ gig: { city: 'Lisboa' } })
    expect(byDate['2026-11-28']).toMatchObject({ gig: null, hold: 'pre' })
  })
})

describe('availability check', () => {
  const ctx = { gigs, holds, window, demo: true }
  it('reports each state like the prototype', () => {
    expect(checkDate('2026-11-28', ctx)).toMatchObject({ ok: true, state: 'pre', canRequest: true })
    expect(checkDate('2026-11-14', ctx)).toMatchObject({ ok: true, state: 'gig', canRequest: false, message: 'Ocupado: concerto em Lisboa (Cais do Som). Escolha outro dia.' })
    expect(checkDate('2027-04-10', ctx)).toMatchObject({ state: 'ocupado', canRequest: false })
    expect(checkDate('2026-11-07', ctx)).toMatchObject({ state: 'livre', message: 'Livre (demo): sáb, 7 de novembro de 2026.' })
    expect(checkDate('2026-11-07', { ...ctx, demo: false }).message).toBe('Livre: sáb, 7 de novembro de 2026.')
  })
  it('refuses empty, impossible and out-of-window days', () => {
    expect(checkDate('', ctx)).toMatchObject({ ok: false, reason: 'empty' })
    expect(checkDate('2027-02-30', ctx)).toMatchObject({ ok: false, reason: 'invalid' })
    expect(checkDate('2026-10-01', ctx)).toMatchObject({ ok: false, reason: 'range' })
    expect(checkDate('2028-01-01', ctx)).toMatchObject({ ok: false, reason: 'range' })
  })
  it('defaults to the first pre-booked day inside the window', () => {
    expect(defaultCheckDay(holds, window)).toBe('2026-11-28')
    expect(defaultCheckDay([], window)).toBe('')
  })
  it('hints busy days without revealing what the private booking is', () => {
    expect(dateHint('2027-04-10', ctx)).toEqual({ tone: 'busy', text: 'Ocupado: já há compromisso a sáb, 10 de abril de 2027.' })
  })
})

describe('booking form', () => {
  const ctx = { gigs, holds, window }
  it('requires event, day and audience, and refuses busy days', () => {
    const d = emptyDraft()
    expect(Object.keys(validateStep(0, d, ctx)).sort()).toEqual(['data', 'publico', 'tipo'])
    const busy = validateStep(0, { ...d, tipo: 'Festival', data: '2026-12-05', publico: '150–500' }, ctx)
    expect(busy.data).toMatch(/ocupada/)
    expect(validateStep(0, { ...d, tipo: 'Festival', data: '2026-11-28', publico: '150–500' }, ctx)).toEqual({})
  })
  it('validates contact details and consent, focusing the first problem', () => {
    const e = validateStep(2, { ...emptyDraft(), nome: 'Ana', email: 'ana@', rgpd: false }, ctx)
    expect(e.email).toMatch(/válido/)
    expect(firstInvalid(2, e)).toBe('email')
    expect(validateStep(2, { ...emptyDraft(), nome: 'Ana', email: 'ana@exemplo.pt', rgpd: true }, ctx)).toEqual({})
  })
  it('summarises and builds a mailto with the request', () => {
    const d = { ...emptyDraft(), tipo: 'Casamento', data: '2026-11-28', publico: 'Até 150 pessoas', local: 'Quinta', cidade: 'Évora', nome: 'Ana', email: 'ana@exemplo.pt', rgpd: true }
    expect(summaryRows(d)[1]).toEqual(['Data', 'sáb, 28 de novembro de 2026 · 22:00'])
    const href = bookingMailto('booking@banda.pt', d, 'Óculos Escuros')
    expect(href.startsWith('mailto:booking%40banda.pt?subject=')).toBe(true)
    expect(decodeURIComponent(href)).toContain('Local: Quinta, Évora')
  })
  it('builds a WhatsApp link and a tel: link from a formatted number', () => {
    const d = { ...emptyDraft(), tipo: 'Casamento', data: '2026-11-28', cidade: 'Évora', nome: 'Ana', email: 'ana@exemplo.pt', rgpd: true }
    const href = bookingWhatsApp('+351 927 408 400', d, 'Óculos Escuros')
    expect(href.startsWith('https://wa.me/351927408400?text=')).toBe(true)
    const text = decodeURIComponent(href.split('text=')[1])
    expect(text).toContain('Pedido de data para Óculos Escuros')
    expect(text).toContain('Evento: Casamento')
    expect(telHref('+351 927 408 400')).toBe('tel:+351927408400')
  })
})

describe('.ics', () => {
  it('marks demo gigs and escapes text', () => {
    const ics = gigICS({ ...gigs[0], venue: 'Cais, do; Som' }, 'Óculos Escuros', new Date('2026-10-29T12:00:00Z'))
    expect(ics).toContain('DTSTART:20261114T223000')
    expect(ics).toContain('SUMMARY:Óculos Escuros · Cais\\, do\; Som (DEMO)')
    expect(ics).toContain('DESCRIPTION:Data de demonstração')
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR')
  })
})

describe('spotify', () => {
  it('turns open.spotify.com links into embed URLs and ignores the rest', () => {
    expect(spotifyEmbedUrl('https://open.spotify.com/artist/65q4m0kjz1ZwrLvVYPiLdZ?si=JB5QzhONTwGh4AeMLhynMQ')).toBe(
      'https://open.spotify.com/embed/artist/65q4m0kjz1ZwrLvVYPiLdZ?theme=0',
    )
    expect(spotifyEmbedUrl('https://open.spotify.com/intl-pt/album/1234567890abcdefghijkl')).toBe(
      'https://open.spotify.com/embed/album/1234567890abcdefghijkl?theme=0',
    )
    expect(spotifyEmbedUrl('https://www.youtube.com/watch?v=x')).toBeNull()
    expect(spotifyEmbedUrl(null)).toBeNull()
  })
})

describe('two-step login (payload-totp)', async () => {
  const { isEditor, canScan, totpDone } = await import('@/access')
  it('only counts an account with an authenticator once its code was entered', () => {
    const admin = { role: 'admin', hasTotp: true, _strategy: 'local-jwt' }
    expect(totpDone(admin)).toBe(false)
    expect(isEditor(admin)).toBe(false)
    expect(canScan(admin)).toBe(false)
    expect(isEditor({ ...admin, _strategy: 'totp' })).toBe(true)
    expect(isEditor({ role: 'admin', hasTotp: false, _strategy: 'local-jwt' })).toBe(true)
    expect(isEditor({ role: 'portaria', _strategy: 'totp', hasTotp: true })).toBe(false)
    expect(canScan({ role: 'portaria' })).toBe(true)
    expect(canScan(null)).toBe(false)
  })
})
