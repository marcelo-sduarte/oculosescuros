/** Calendar-day helpers. Days are 'YYYY-MM-DD' strings; maths happens in UTC so it never shifts. */
import { SITE_TIMEZONE } from './constants'

export const MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const MONTH = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
/** Monday-first header for month grids. */
export const WEEK_HEAD = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/

export function isISODay(s: unknown): s is string {
  if (typeof s !== 'string') return false
  const m = ISO_DAY.exec(s)
  if (!m) return false
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]
}

function parse(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

/** month0 is 0-based, like Date. */
export function isoDay(y: number, month0: number, d: number): string {
  const dt = new Date(Date.UTC(y, month0, d))
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}

export const fmt = {
  day: (s: string) => String(parse(s).getUTCDate()).padStart(2, '0'),
  mon: (s: string) => MON[parse(s).getUTCMonth()],
  month: (s: string) => MONTH[parse(s).getUTCMonth()],
  year: (s: string) => parse(s).getUTCFullYear(),
  wd: (s: string) => WD[parse(s).getUTCDay()],
  long: (s: string) => {
    const d = parse(s)
    return `${WD[d.getUTCDay()]}, ${d.getUTCDate()} de ${MONTH[d.getUTCMonth()]} de ${d.getUTCFullYear()}`
  },
  monthYear: (s: string) => `${MONTH[parse(s).getUTCMonth()]} de ${parse(s).getUTCFullYear()}`,
}

/** The calendar day of an instant (or of a Payload date value) in the band's timezone. */
export function dayInZone(value: Date | string, timeZone = SITE_TIMEZONE): string {
  const date = typeof value === 'string' ? new Date(value) : value
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}

/** Payload stores day-only dates as instants; store them at 12:00 UTC so every timezone agrees. */
export function dayToPayloadDate(day: string): string {
  return `${day}T12:00:00.000Z`
}

export type YearMonth = { y: number; m: number }

export const ymOf = (day: string): YearMonth => ({ y: +day.slice(0, 4), m: +day.slice(5, 7) - 1 })
export const ymIndex = (ym: YearMonth) => ym.y * 12 + ym.m
export const ymFromIndex = (i: number): YearMonth => ({ y: Math.floor(i / 12), m: i % 12 })

export function addDays(day: string, n: number): string {
  const d = parse(day)
  return isoDay(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n)
}
