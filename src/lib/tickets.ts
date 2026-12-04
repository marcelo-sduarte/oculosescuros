/** Server-only: ticket check-in at the door. Validation and storage happen here, never in the browser. */
import { createHash } from 'crypto'
import type { Payload } from 'payload'
import { sql } from '@payloadcms/db-sqlite'

import tickets from '@/data/ingressos-2027-01-09.json'

export const EVENT = {
  id: tickets.event_id,
  name: tickets.event_name,
  date: tickets.event_date,
  time: tickets.event_time,
} as const

/** Printed on the test QR: proves the scanner works without using up a ticket. */
export const TEST_CODE = 'OES27-TESTE-LEITOR'

export type CheckIn =
  | { kind: 'valid'; number: string; at: string }
  | { kind: 'used'; number: string; at: string; by: string | null }
  | { kind: 'invalid' }
  | { kind: 'test' }
  | { kind: 'empty' }

export type DoorStats = {
  total: number
  checkedIn: number
  recent: { number: string; at: string; by: string | null }[]
}

export const sha256Hex = (text: string) => createHash('sha256').update(text.trim(), 'utf8').digest('hex')

/** Libsql via Drizzle: one place for the raw queries the Local API cannot do atomically. */
type Db = { all: <T>(q: ReturnType<typeof sql>) => Promise<T[]> }
const drizzle = (payload: Payload) => (payload.db as unknown as { drizzle: Db }).drizzle
// Drizzle's libsql get() throws on zero rows, so take the first row of all().
const db = (payload: Payload) => ({
  all: <T>(q: ReturnType<typeof sql>) => drizzle(payload).all<T>(q),
  get: async <T>(q: ReturnType<typeof sql>) => (await drizzle(payload).all<T>(q))[0] as T | undefined,
})

/**
 * Checks a scanned QR in. The UPDATE only touches a ticket that has not been used yet, so two
 * phones scanning the same ticket at the same moment cannot both get "valid".
 */
export async function checkIn(payload: Payload, raw: unknown, userId: number | string, now = new Date()): Promise<CheckIn> {
  const code = typeof raw === 'string' ? raw.trim() : ''
  if (!code || code.length > 512) return { kind: 'empty' }
  if (code === TEST_CODE) return { kind: 'test' }

  const hash = sha256Hex(code)
  const at = now.toISOString()
  const won = await db(payload).get<{ number: string; checked_in_at: string }>(sql`
    UPDATE tickets SET checked_in_at = ${at}, checked_in_by_id = ${Number(userId)}, updated_at = ${at}
    WHERE sha256 = ${hash} AND checked_in_at IS NULL
    RETURNING number, checked_in_at`)
  if (won) return { kind: 'valid', number: won.number, at: won.checked_in_at }

  const seen = await db(payload).get<{ number: string; checked_in_at: string | null; staff: string | null }>(sql`
    SELECT t.number, t.checked_in_at, COALESCE(u.name, u.email) AS staff
    FROM tickets t LEFT JOIN users u ON u.id = t.checked_in_by_id
    WHERE t.sha256 = ${hash}`)
  if (seen?.checked_in_at) return { kind: 'used', number: seen.number, at: seen.checked_in_at, by: seen.staff }
  return { kind: 'invalid' }
}

export async function doorStats(payload: Payload, eventId: string = EVENT.id): Promise<DoorStats> {
  const counts = await db(payload).get<{ total: number; checked_in: number }>(sql`
    SELECT COUNT(*) AS total, COUNT(checked_in_at) AS checked_in FROM tickets WHERE event_id = ${eventId}`)
  const recent = await db(payload).all<{ number: string; at: string; staff: string | null }>(sql`
    SELECT t.number, t.checked_in_at AS at, COALESCE(u.name, u.email) AS staff
    FROM tickets t LEFT JOIN users u ON u.id = t.checked_in_by_id
    WHERE t.event_id = ${eventId} AND t.checked_in_at IS NOT NULL
    ORDER BY t.checked_in_at DESC LIMIT 8`)
  return {
    total: Number(counts?.total ?? 0),
    checkedIn: Number(counts?.checked_in ?? 0),
    recent: recent.map((r) => ({ number: r.number, at: r.at, by: r.staff })),
  }
}

/** All tickets with their check-in, for the CSV export (Excel in Portugal opens ";" with a BOM). */
export async function entriesCsv(payload: Payload, eventId: string = EVENT.id): Promise<string> {
  const rows = await db(payload).all<{ number: string; at: string | null; staff: string | null }>(sql`
    SELECT t.number, t.checked_in_at AS at, COALESCE(u.name, u.email) AS staff
    FROM tickets t LEFT JOIN users u ON u.id = t.checked_in_by_id
    WHERE t.event_id = ${eventId} ORDER BY t.number`)
  const lisbon = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'Europe/Lisbon' })
  const cell = (v: string) => `"${v.replaceAll('"', '""')}"`
  const lines = [['Numero', 'Entrou', 'DataHora_ISO', 'DataHora_Portugal', 'Lido_por']]
  for (const r of rows) {
    lines.push([r.number, r.at ? 'sim' : 'nao', r.at ?? '', r.at ? lisbon.format(new Date(r.at)) : '', r.staff ?? ''])
  }
  return '﻿' + lines.map((l) => l.map(cell).join(';')).join('\r\n')
}
