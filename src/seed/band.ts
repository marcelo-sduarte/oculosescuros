/**
 * Real band content (`pnpm seed:band`). Safe to run more than once:
 *  - uploads the band's photos and creates the members, concerts and release that are missing
 *    (keyed by seedKey `band:…`); records you edited or created yourself are never overwritten;
 *  - takes the demo off the site: demo concerts, releases and videos go back to draft and demo
 *    reserved days are deleted (`pnpm seed:missing` can restore them);
 *  - points the Site photos at the band's photos when they are empty or still illustrative, fills
 *    empty texts, replaces the demo agenda/video notes, adds Spotify, and turns the demo notices off.
 * It also records `seededAt`, so the demo seed never runs on top of real content afterwards.
 */
import path from 'path'
import type { CollectionSlug, Payload } from 'payload'
import { fileURLToPath } from 'url'

import { dayToPayloadDate } from '../lib/dates'
import type { Media, Site } from '../payload-types'
import { bandConcerts, bandMembers, bandPhotos, bandRelease, bandSite, type BandPhotoKey } from './band-data'
import { demoSite } from './demo-data'

const dirname = path.dirname(fileURLToPath(import.meta.url))
export const BAND_PHOTO_DIR = path.resolve(dirname, '../../public/band/photos')

/** The band's first opening line (Dec 2026), replaced by bandSite.heroLede where nobody edited it. */
export const PREVIOUS_HERO_LEDE = 'Axé, pagode baiano e muito Carnaval. Uma banda de brasileiros em Portugal que leva a festa de Salvador para o palco.'

export type BandSeedReport = { created: Record<string, number>; unpublished: Record<string, number>; siteFieldsSet: string[] }

const isEmpty = (v: unknown) => v == null || v === '' || (Array.isArray(v) && v.length === 0)

async function findBySeedKey(payload: Payload, collection: CollectionSlug, seedKey: string) {
  const res = await payload.find({ collection, where: { seedKey: { equals: seedKey } }, limit: 1, depth: 0, draft: true })
  return res.docs[0] as { id: number } | undefined
}

export async function seedBand(payload: Payload): Promise<BandSeedReport> {
  const report: BandSeedReport = { created: {}, unpublished: {}, siteFieldsSet: [] }
  const bump = (r: Record<string, number>, k: string, n = 1) => (r[k] = (r[k] ?? 0) + n)

  // 1 · Band photos → media
  const photoId = {} as Record<BandPhotoKey, number>
  for (const key of Object.keys(bandPhotos) as BandPhotoKey[]) {
    const seedKey = `band-photo:${key}`
    const found = await findBySeedKey(payload, 'media', seedKey)
    if (found) {
      photoId[key] = found.id
      continue
    }
    const doc = await payload.create({
      collection: 'media',
      filePath: path.join(BAND_PHOTO_DIR, `${key}.webp`),
      data: { title: bandPhotos[key].title, alt: bandPhotos[key].alt, illustrative: false, seedKey },
    })
    photoId[key] = doc.id
    bump(report.created, 'media')
  }

  // 2 · Members, concerts, release: create the missing ones only
  async function ensure(collection: CollectionSlug, key: string, data: Record<string, unknown>) {
    const seedKey = `band:${key}`
    if (await findBySeedKey(payload, collection, seedKey)) return
    await payload.create({ collection, data: { ...data, seedKey } as never })
    bump(report.created, collection)
  }
  for (const [i, m] of bandMembers.entries()) {
    await ensure('members', `member:${m.key}`, { name: m.name, role: m.role, group: m.group, order: (i + 1) * 10 })
  }
  for (const g of bandConcerts) {
    await ensure('concerts', `concert:${g.key}`, {
      date: dayToPayloadDate(g.date), time: g.time, city: g.city, venue: g.venue, type: g.type,
      ticketStatus: g.ticketStatus, photo: photoId[g.photo], demo: false, _status: 'published',
    })
  }
  await ensure('releases', `release:${bandRelease.key}`, {
    title: bandRelease.title, kind: bandRelease.kind, cover: photoId[bandRelease.cover],
    tracks: bandRelease.tracks, links: bandRelease.links, demo: false, _status: 'published',
  })

  // 3 · Demo off the public site
  for (const collection of ['concerts', 'releases', 'videos'] as const) {
    const res = await payload.update({
      collection,
      where: { and: [{ demo: { equals: true } }, { _status: { equals: 'published' } }] },
      data: { _status: 'draft' },
    })
    if (res.docs.length) bump(report.unpublished, collection, res.docs.length)
  }
  const holds = await payload.delete({ collection: 'availability', where: { demo: { equals: true } } })
  if (holds.docs.length) bump(report.unpublished, 'availability', holds.docs.length)

  // 4 · Site global
  const site = (await payload.findGlobal({ slug: 'site', depth: 1 })) as Site
  const set: Partial<Site> = {}
  const mark = <K extends keyof Site>(k: K, v: Site[K]) => {
    set[k] = v
    report.siteFieldsSet.push(k)
  }
  const illustrative = (v: Site['heroImage']) => isEmpty(v) || (typeof v === 'object' && (v as Media).illustrative)
  if (illustrative(site.heroImage)) mark('heroImage', photoId[bandSite.heroImage])
  if (illustrative(site.hireImage)) mark('hireImage', photoId[bandSite.hireImage])
  if (illustrative(site.bookingImage)) mark('bookingImage', photoId[bandSite.bookingImage])
  if (isEmpty(site.heroLede) || site.heroLede === demoSite.heroLede || site.heroLede === PREVIOUS_HERO_LEDE) mark('heroLede', bandSite.heroLede)
  if (isEmpty(site.agendaNote) || site.agendaNote === demoSite.agendaNote) mark('agendaNote', bandSite.agendaNote)
  if (site.videoNote === demoSite.videoNote) mark('videoNote', bandSite.videoNote)
  if (isEmpty(site.bookingIntro) || site.bookingIntro === demoSite.bookingIntro) mark('bookingIntro', bandSite.bookingIntro)
  for (const k of ['season', 'hireTitle', 'formats'] as const) {
    if (isEmpty(site[k])) mark(k, demoSite[k] as never)
  }
  if (isEmpty(site.bookingWindowEnd)) mark('bookingWindowEnd', dayToPayloadDate(demoSite.bookingWindowEnd))
  const socials = [...(site.socials ?? [])].map(({ label, url }) => ({ label, url }))
  for (const s of bandSite.socials) if (!socials.some((x) => x.url?.split('?')[0] === s.url)) socials.push(s)
  if (socials.length !== (site.socials ?? []).length) mark('socials', socials)
  if (isEmpty(site.bookingPhone)) mark('bookingPhone', bandSite.bookingPhone)
  if (site.demoNotices !== false) mark('demoNotices', false)
  await payload.updateGlobal({ slug: 'site', data: { ...set, seededAt: site.seededAt ?? new Date().toISOString() } })
  return report
}
