/** The seed must not mix demo dates into an agenda the band already started. */
import type { Payload } from 'payload'
import { afterAll, beforeAll, expect, it } from 'vitest'

import { bootPayload } from './helpers'

let payload: Payload
beforeAll(async () => {
  ;({ payload } = await bootPayload('cms-existing'))
})
afterAll(async () => {
  await payload?.destroy()
})

it('skips demo concerts when real ones exist, and keeps filled-in settings', async () => {
  await payload.create({ collection: 'concerts', data: { date: '2026-12-01T12:00:00.000Z', time: '22:00', city: 'Braga', venue: 'Sala real', type: 'clube', ticketStatus: 'bilhetes', _status: 'published' } })
  await payload.updateGlobal({ slug: 'site', data: { season: '2027', bookingEmail: 'booking@exemplo.pt' } })
  const { seed } = await import('@/seed/seed')
  const r = await seed(payload)
  expect(r.created.concerts).toBeUndefined()
  expect(r.skipped.join()).toMatch(/concerts/)
  expect(r.created.videos).toBe(3)
  expect(r.siteFieldsFilled).not.toContain('season')

  const { getHomeData } = await import('@/lib/site-data')
  const d = await getHomeData(new Date('2026-10-29T10:00:00Z'))
  expect(d.gigs.map((g) => g.city)).toEqual(['Braga'])
  expect(d.gigs[0].demo).toBe(false)
  expect(d.site.season).toBe('2027')
  expect(d.site.bookingEmail).toBe('booking@exemplo.pt')
})
