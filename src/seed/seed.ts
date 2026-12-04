/**
 * Idempotent demo seed.
 *  - First run: uploads the illustrative photos and creates the demo concerts, reserved days,
 *    release and videos, and fills the empty fields of the "site" global. Then it records `seededAt`.
 *  - Later runs: do nothing (report "already seeded"), unless `addMissing` is set, which re-creates
 *    demo records that were deleted. Existing documents and filled-in fields are never overwritten.
 *  - A collection that already holds the band's own (non-seed) documents is left alone entirely,
 *    so demo dates are never mixed into a real agenda.
 */
import { readFileSync } from 'fs'
import path from 'path'
import type { CollectionSlug, Payload } from 'payload'
import { fileURLToPath } from 'url'

import { dayToPayloadDate } from '../lib/dates'
import type { Site } from '../payload-types'
import { demoConcerts, demoHolds, demoPhotos, demoRelease, demoSite, demoVideos, type DemoPhotoKey } from './demo-data'

const dirname = path.dirname(fileURLToPath(import.meta.url))
export const PHOTO_DIR = path.resolve(dirname, '../../public/demo/photos')

type CreditInfo = { page: string; author: string; license: string; licenseUrl: string }

export type SeedReport = {
  status: 'seeded' | 'already-seeded'
  seededAt: string | null
  created: Record<string, number>
  skipped: string[]
  siteFieldsFilled: string[]
}

const isEmpty = (v: unknown) => v == null || v === '' || (Array.isArray(v) && v.length === 0)

async function findBySeedKey(payload: Payload, collection: CollectionSlug, seedKey: string) {
  const res = await payload.find({ collection, where: { seedKey: { equals: seedKey } }, limit: 1, depth: 0, draft: true })
  return res.docs[0] as { id: number } | undefined
}

/** True when the collection has real (non-demo) documents: the band's own or from `pnpm seed:band`. */
async function hasOwnContent(payload: Payload, collection: CollectionSlug) {
  const res = await payload.count({ collection, where: { demo: { not_equals: true } } })
  return res.totalDocs > 0
}

export async function seed(payload: Payload, opts: { addMissing?: boolean } = {}): Promise<SeedReport> {
  const site = (await payload.findGlobal({ slug: 'site', depth: 0 })) as Site
  const report: SeedReport = { status: 'seeded', seededAt: site.seededAt ?? null, created: {}, skipped: [], siteFieldsFilled: [] }
  if (site.seededAt && !opts.addMissing) return { ...report, status: 'already-seeded' }

  const bump = (k: string) => (report.created[k] = (report.created[k] ?? 0) + 1)

  // 1 · Illustrative photos → media
  const credits = JSON.parse(readFileSync(path.join(PHOTO_DIR, 'credits.json'), 'utf8')) as Record<DemoPhotoKey, CreditInfo>
  const photoId = {} as Record<DemoPhotoKey, number>
  for (const key of Object.keys(demoPhotos) as DemoPhotoKey[]) {
    const seedKey = `demo-photo:${key}`
    const found = await findBySeedKey(payload, 'media', seedKey)
    if (found) {
      photoId[key] = found.id
      continue
    }
    const c = credits[key]
    const doc = await payload.create({
      collection: 'media',
      filePath: path.join(PHOTO_DIR, `${key}.webp`),
      data: {
        title: key.replace(/-/g, ' '),
        alt: demoPhotos[key],
        illustrative: true,
        author: c.author,
        license: c.license,
        licenseUrl: c.licenseUrl,
        sourceUrl: c.page,
        seedKey,
      },
    })
    photoId[key] = doc.id
    bump('media')
  }

  // 2 · Collections: each demo record once, keyed by seedKey
  async function seedCollection<T>(collection: CollectionSlug, items: T[], key: (i: T) => string, data: (i: T) => Record<string, unknown>) {
    if (await hasOwnContent(payload, collection)) {
      report.skipped.push(`${collection}: já tem conteúdo da banda, a demo não foi acrescentada`)
      return
    }
    for (const item of items) {
      const seedKey = `demo:${key(item)}`
      if (await findBySeedKey(payload, collection, seedKey)) continue
      await payload.create({ collection, data: { ...data(item), demo: true, seedKey } as never })
      bump(collection)
    }
  }

  await seedCollection('concerts', demoConcerts, (g) => g.key, (g) => ({
    date: dayToPayloadDate(g.date), time: g.time, city: g.city, venue: g.venue, type: g.type,
    ticketStatus: g.ticketStatus, photo: photoId[g.photo], _status: 'published',
  }))
  await seedCollection('availability', demoHolds, (h) => h.key, (h) => ({
    date: dayToPayloadDate(h.date), state: h.state, internalNote: 'Exemplo de nota interna (demo): só aparece no painel.',
  }))
  await seedCollection('releases', [demoRelease], (r) => r.key, (r) => ({
    title: r.title, kind: r.kind, cover: photoId[r.cover], tracks: r.tracks, links: r.links, _status: 'published',
  }))
  await seedCollection('videos', demoVideos, (v) => v.key, (v) => ({
    title: v.title, meta: v.meta, thumbnail: photoId[v.thumbnail], order: v.order, _status: 'published',
  }))

  // 3 · Site global: only fill fields that are still empty
  const wanted: Partial<Site> = {
    bandName: demoSite.bandName,
    season: demoSite.season,
    heroLede: demoSite.heroLede,
    heroImage: photoId[demoSite.heroImage],
    agendaNote: demoSite.agendaNote,
    videoNote: demoSite.videoNote,
    hireTitle: demoSite.hireTitle,
    hireImage: photoId[demoSite.hireImage],
    bookingWindowEnd: dayToPayloadDate(demoSite.bookingWindowEnd),
    formats: demoSite.formats,
    bookingIntro: demoSite.bookingIntro,
    bookingImage: photoId[demoSite.bookingImage],
    socials: demoSite.socials,
  }
  const fill: Partial<Site> = {}
  for (const [k, v] of Object.entries(wanted) as [keyof Site, unknown][]) {
    if (isEmpty(site[k])) {
      ;(fill as Record<string, unknown>)[k] = v
      report.siteFieldsFilled.push(k)
    }
  }
  const seededAt = site.seededAt ?? new Date().toISOString()
  await payload.updateGlobal({ slug: 'site', data: { ...fill, seededAt } })
  report.seededAt = seededAt
  return report
}
