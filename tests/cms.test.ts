/** Seed + public content mapping against a real (temporary) Payload/SQLite database. */
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { getHomeData as GetHomeData } from '@/lib/site-data'
import type { seed as Seed } from '@/seed/seed'
import { bootPayload } from './helpers'

let payload: Payload
let seed: typeof Seed
let getHomeData: typeof GetHomeData
const NOW = new Date('2026-10-29T10:00:00Z')

const count = async (collection: 'media' | 'concerts' | 'availability' | 'releases' | 'videos') =>
  (await payload.count({ collection })).totalDocs

beforeAll(async () => {
  ;({ payload } = await bootPayload('cms'))
  ;({ seed } = await import('@/seed/seed'))
  ;({ getHomeData } = await import('@/lib/site-data'))
})
afterAll(async () => {
  await payload?.destroy()
})

describe('seed', () => {
  it('creates the approved demo content once', async () => {
    const r = await seed(payload)
    expect(r.status).toBe('seeded')
    expect(r.created).toEqual({ media: 11, concerts: 8, availability: 4, releases: 1, videos: 3 })
    const again = await seed(payload)
    expect(again.status).toBe('already-seeded')
    expect(await count('concerts')).toBe(8)
    expect(await count('media')).toBe(11)
  })
})

describe('homepage data (public access)', () => {
  it('matches the Ribalta demo', async () => {
    const d = await getHomeData(NOW)
    expect(d.today).toBe('2026-10-29')
    expect(d.site.bandName).toBe('Óculos Escuros')
    expect(d.site.season).toBe('2026/27')
    expect(d.site.bookingEmail).toBeNull()
    expect(d.site.socials).toEqual([{ label: 'Instagram @axeoculosescuros', url: 'https://www.instagram.com/axeoculosescuros/' }])
    expect(d.gigs.map((g) => `${g.date} ${g.city}`)).toEqual([
      '2026-11-14 Lisboa', '2026-11-22 Porto', '2026-12-05 Madrid', '2026-12-31 Salvador',
      '2027-01-16 Coimbra', '2027-02-06 Recife', '2027-02-13 Salvador', '2027-03-20 Faro',
    ])
    expect(d.gigs.every((g) => g.demo && g.photo?.src.startsWith('/api/media/file/'))).toBe(true)
    expect(d.holds).toEqual([
      { date: '2026-11-28', state: 'pre' }, { date: '2026-12-12', state: 'pre' },
      { date: '2027-01-30', state: 'pre' }, { date: '2027-04-10', state: 'ocupado' },
    ])
    expect(d.window).toEqual({ min: '2026-10-29', max: '2027-12-31' })
    expect(d.release?.title).toBe('Lente Azul')
    expect(d.release?.tracks).toHaveLength(4)
    expect(d.videos.map((v) => v.title)).toEqual(['Festival de verão', 'Sala cheia, luz azul', 'Percussão de perto'])
    expect(d.site.heroImage?.tag).toBe('Foto ilustrativa · não é a banda · PinkBeachPlanet, CC BY-SA 4.0')
    expect(d.credits).toHaveLength(11)
  })

  it('never ships internal notes or seed keys to the page', async () => {
    const json = JSON.stringify(await getHomeData(NOW))
    expect(json).not.toMatch(/nota interna|internalNote|seedKey|seededAt/i)
  })

  it('hides drafts and past concerts', async () => {
    await payload.create({ collection: 'concerts', draft: true, data: { date: '2026-11-15T12:00:00.000Z', time: '21:00', city: 'Rascunho', venue: 'Sala X', type: 'clube', ticketStatus: 'breve', _status: 'draft' } })
    await payload.create({ collection: 'concerts', data: { date: '2026-10-01T12:00:00.000Z', time: '21:00', city: 'Passado', venue: 'Sala Y', type: 'clube', ticketStatus: 'breve', _status: 'published' } })
    const cities = (await getHomeData(NOW)).gigs.map((g) => g.city)
    expect(cities).not.toContain('Rascunho')
    expect(cities).not.toContain('Passado')
    expect(cities).toHaveLength(8)
  })

  it('applies collection access for anonymous reads', async () => {
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
    const holds = await payload.find({ collection: 'availability', overrideAccess: false, limit: 1 })
    expect(holds.docs[0]).not.toHaveProperty('internalNote')
    const asEditor = await payload.find({ collection: 'availability', limit: 1 })
    expect(asEditor.docs[0].internalNote).toMatch(/nota interna/)
  })
})

describe('repeat seeding never overwrites', () => {
  it('restores deleted demo records only, keeping edits', async () => {
    const lisboa = (await payload.find({ collection: 'concerts', where: { city: { equals: 'Lisboa' } } })).docs[0]
    await payload.update({ collection: 'concerts', id: lisboa.id, data: { city: 'Lisboa (editado)' } })
    await payload.updateGlobal({ slug: 'site', data: { heroLede: 'Texto da banda.' } })
    const v = (await payload.find({ collection: 'videos', limit: 1 })).docs[0]
    await payload.delete({ collection: 'videos', id: v.id })

    expect((await seed(payload)).status).toBe('already-seeded')
    expect(await count('videos')).toBe(2)

    const r = await seed(payload, { addMissing: true })
    expect(r.created).toEqual({ videos: 1 })
    expect(r.siteFieldsFilled).toEqual([])
    expect(await count('videos')).toBe(3)
    const d = await getHomeData(NOW)
    expect(d.gigs[0].city).toBe('Lisboa (editado)')
    expect(d.site.heroLede).toBe('Texto da banda.')
  })
})
