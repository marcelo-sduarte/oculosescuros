/** Agenda logic from prototype 09 (round2.js `calendar`): filter, month groups, month grid and range. */
import type { GigType } from './constants'
import { fmt, isoDay, type YearMonth, ymFromIndex, ymIndex, ymOf } from './dates'
import type { Gig, Hold } from './types'

export type AgendaFilter = 'todos' | GigType

export function upcoming(gigs: Gig[], today: string): Gig[] {
  return gigs.filter((g) => g.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
}

export function filterGigs(gigs: Gig[], filter: AgendaFilter): Gig[] {
  return filter === 'todos' ? gigs : gigs.filter((g) => g.type === filter)
}

export type MonthGroup = { key: string; label: string; gigs: Gig[] }

/** Consecutive month groups, labelled like "novembro 2026". Expects date-sorted input. */
export function groupByMonth(gigs: Gig[]): MonthGroup[] {
  const groups: MonthGroup[] = []
  for (const g of gigs) {
    const key = g.date.slice(0, 7)
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.gigs.push(g)
    else groups.push({ key, label: `${fmt.month(g.date)} ${fmt.year(g.date)}`, gigs: [g] })
  }
  return groups
}

/**
 * Months the month view can browse: from the first to the last month that has a gig or a reserved day.
 * Falls back to the current month when there is nothing to show.
 */
export function monthRange(gigs: Gig[], holds: Hold[], today: string): { min: YearMonth; max: YearMonth } {
  const days = [...gigs.map((g) => g.date), ...holds.map((h) => h.date)].filter((d) => d >= today).sort()
  if (!days.length) return { min: ymOf(today), max: ymOf(today) }
  return { min: ymOf(days[0]), max: ymOf(days[days.length - 1]) }
}

export function clampMonth(ym: YearMonth, range: { min: YearMonth; max: YearMonth }): YearMonth {
  const i = Math.min(Math.max(ymIndex(ym), ymIndex(range.min)), ymIndex(range.max))
  return ymFromIndex(i)
}

export function shiftMonth(ym: YearMonth, delta: number): YearMonth {
  return ymFromIndex(ymIndex(ym) + delta)
}

export type MonthCell =
  | { kind: 'pad'; key: string }
  | { kind: 'day'; key: string; day: number; date: string; gig: Gig | null; hold: Hold['state'] | null }

/** Monday-first grid cells: leading pads, then every day with its gig (if visible) or hold. */
export function monthCells(ym: YearMonth, gigs: Gig[], holds: Hold[]): MonthCell[] {
  const first = new Date(Date.UTC(ym.y, ym.m, 1))
  const lead = (first.getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate()
  const gigByDate = new Map<string, Gig>()
  for (const g of gigs) if (!gigByDate.has(g.date)) gigByDate.set(g.date, g)
  const holdByDate = new Map(holds.map((h) => [h.date, h.state] as const))
  const cells: MonthCell[] = []
  for (let i = 0; i < lead; i++) cells.push({ kind: 'pad', key: `p${i}` })
  for (let d = 1; d <= days; d++) {
    const date = isoDay(ym.y, ym.m, d)
    cells.push({ kind: 'day', key: date, day: d, date, gig: gigByDate.get(date) ?? null, hold: holdByDate.get(date) ?? null })
  }
  return cells
}
