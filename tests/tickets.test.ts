/** Door check-in against a real (temporary) database with the migrated ticket list. */
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type * as Tickets from '@/lib/tickets'
import { bootPayload } from './helpers'

let payload: Payload
let t: typeof Tickets
let doorId: number
let adminId: number

beforeAll(async () => {
  ;({ payload } = await bootPayload('tickets'))
  t = await import('@/lib/tickets')
  const admin = await payload.create({ collection: 'users', data: { email: 'a@x.pt', password: 'segredo-123', role: 'portaria' } })
  // @ts-expect-error role is left out on purpose: it defaults to door staff
  const door = await payload.create({ collection: 'users', data: { email: 'p@x.pt', password: 'segredo-123', name: 'Porta 1' } })
  adminId = admin.id
  doorId = door.id
})
afterAll(async () => {
  await payload?.destroy()
})

describe('staff roles', () => {
  it('makes the first account an editor and later ones door staff by default', async () => {
    expect((await payload.findByID({ collection: 'users', id: adminId })).role).toBe('admin')
    expect((await payload.findByID({ collection: 'users', id: doorId })).role).toBe('portaria')
  })

  it('keeps door staff out of /admin and site content', async () => {
    const door = await payload.findByID({ collection: 'users', id: doorId })
    const user = { ...door, collection: 'users' as const }
    await expect(
      payload.updateGlobal({ slug: 'site', data: { bandName: 'X' }, overrideAccess: false, user }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'tickets', overrideAccess: false, user })).rejects.toThrow()
    await expect(
      payload.update({ collection: 'users', id: doorId, data: { role: 'admin' }, overrideAccess: false, user }),
    ).rejects.toThrow()
    const users = await payload.find({ collection: 'users', overrideAccess: false, user })
    expect(users.docs.map((u) => u.id)).toEqual([doorId])
  })
})

describe('check-in', () => {
  it('loads the 150 printed tickets', async () => {
    const s = await t.doorStats(payload)
    expect(s).toEqual({ total: 150, checkedIn: 0, recent: [] })
  })

  it('accepts a known QR once, then refuses it as used', async () => {
    // Stand in a known secret for ticket 007 by pointing its hash at a code we control.
    await payload.update({ collection: 'tickets', where: { number: { equals: '007' } }, data: { sha256: t.sha256Hex('QR-007') } })
    const first = await t.checkIn(payload, '  QR-007\n', doorId, new Date('2027-01-09T21:05:00Z'))
    expect(first).toEqual({ kind: 'valid', number: '007', at: '2027-01-09T21:05:00.000Z' })
    const again = await t.checkIn(payload, 'QR-007', adminId)
    expect(again).toEqual({ kind: 'used', number: '007', at: '2027-01-09T21:05:00.000Z', by: 'Porta 1' })
    const s = await t.doorStats(payload)
    expect(s.checkedIn).toBe(1)
    expect(s.recent).toEqual([{ number: '007', at: '2027-01-09T21:05:00.000Z', by: 'Porta 1' }])
  })

  it('lets only one of two simultaneous scans win', async () => {
    await payload.update({ collection: 'tickets', where: { number: { equals: '008' } }, data: { sha256: t.sha256Hex('QR-008') } })
    const results = await Promise.all([t.checkIn(payload, 'QR-008', doorId), t.checkIn(payload, 'QR-008', adminId)])
    expect(results.map((r) => r.kind).sort()).toEqual(['used', 'valid'])
  })

  it('handles unknown, empty and test codes without using a ticket', async () => {
    expect(await t.checkIn(payload, 'https://exemplo.pt/falso', doorId)).toEqual({ kind: 'invalid' })
    expect(await t.checkIn(payload, '   ', doorId)).toEqual({ kind: 'empty' })
    expect(await t.checkIn(payload, 42, doorId)).toEqual({ kind: 'empty' })
    expect(await t.checkIn(payload, t.TEST_CODE, doorId)).toEqual({ kind: 'test' })
    expect((await t.doorStats(payload)).checkedIn).toBe(2)
  })

  it('exports every ticket to CSV with its entry time', async () => {
    const csv = await t.entriesCsv(payload)
    const lines = csv.split('\r\n')
    expect(lines).toHaveLength(151)
    expect(lines[0]).toBe('﻿"Numero";"Entrou";"DataHora_ISO";"DataHora_Portugal";"Lido_por"')
    expect(lines[7]).toBe('"007";"sim";"2027-01-09T21:05:00.000Z";"09/01/27, 21:05:00";"Porta 1"')
    expect(lines[1]).toBe('"001";"nao";"";"";""')
  })
})
