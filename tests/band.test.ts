/** Real band content: `seedBand` on top of the demo, against a temporary Payload/SQLite database. */
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { getHomeData as GetHomeData } from '@/lib/site-data'
import type { seedBand as SeedBand } from '@/seed/band'
import type { seed as Seed } from '@/seed/seed'
import { bootPayload } from './helpers'

let payload: Payload
let seed: typeof Seed
let seedBand: typeof SeedBand
let getHomeData: typeof GetHomeData
const NOW = new Date('2026-12-04T10:00:00Z')

beforeAll(async () => {
  ;({ payload } = await bootPayload('band'))
  ;({ seed } = await import('@/seed/seed'))
  ;({ seedBand } = await import('@/seed/band'))
  ;({ getHomeData } = await import('@/lib/site-data'))
})
afterAll(async () => {
  await payload?.destroy()
})

describe('seedBand', () => {
  it('replaces the demo with the band, once', async () => {
    await seed(payload)
    const r = await seedBand(payload)
    expect(r.created).toEqual({ media: 7, members: 9, concerts: 1, releases: 1 })
    expect(r.unpublished).toEqual({ concerts: 8, releases: 1, videos: 3, availability: 4 })
    const again = await seedBand(payload)
    expect(again.created).toEqual({})
    expect(again.unpublished).toEqual({})
  })

  it('shows only real content on the homepage', async () => {
    const d = await getHomeData(NOW)
    expect(d.gigs.map((g) => [g.date, g.city])).toEqual([['2027-01-09', 'Vila Nova de Famalicão']])
    expect(d.holds).toEqual([])
    expect(d.videos).toEqual([])
    expect(d.release?.title).toBe('Viver é diferente de estar Vivo')
    expect(d.release?.tracks).toHaveLength(8)
    expect(d.members.map((m) => m.name)).toContain('Thays Fiorin')
    expect(d.members.filter((m) => m.group === 'tecnica')).toHaveLength(2)
    expect(d.site.demoNotices).toBe(false)
    expect(d.site.bookingPhone).toBe('+351 927 408 400')
    expect(d.site.heroImage?.tag ?? null).toBeNull()
    expect(d.credits.some((c) => c.illustrative)).toBe(false)
    expect(d.site.socials.map((s) => s.label)).toEqual(['Instagram @axeoculosescuros', 'Spotify'])
  })

  it('keeps the demo seed from adding demo dates next to real ones', async () => {
    const r = await seed(payload, { addMissing: true })
    expect(r.created.concerts ?? 0).toBe(0)
  })
})
