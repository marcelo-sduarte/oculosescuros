/** "+ Cal": a one-event .ics file for a gig. Demo gigs say so in the title and description. */
import type { Gig } from './types'

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

function stamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

export function gigICS(g: Gig, bandName: string, now = new Date()): string {
  const day = g.date.replace(/-/g, '')
  const time = `${g.time.replace(':', '')}00`
  const summary = `${bandName} · ${g.venue}${g.demo ? ' (DEMO)' : ''}`
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Oculos Escuros//site//PT',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${g.id}-${day}@oculosescuros.local`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${day}T${time}`,
    `SUMMARY:${esc(summary)}`,
    `LOCATION:${esc(`${g.venue}, ${g.city}`)}`,
    ...(g.demo ? ['DESCRIPTION:Data de demonstração — não é um concerto real.'] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.join('\r\n')
}

export const icsFilename = (g: Gig) => `oculos-escuros-${g.date}.ics`
