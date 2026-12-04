/** Server-only: reads the homepage content through Payload's Local API with public access rules. */
import config from '@payload-config'
import { getPayload } from 'payload'

import { addDays, dayInZone, dayToPayloadDate } from './dates'
import { buildHomeData } from './map'
import type { HomeData } from './types'

export async function getHomeData(now = new Date()): Promise<HomeData> {
  const payload = await getPayload({ config })
  const today = dayInZone(now)
  // One day of slack around timezones; the exact "from today" cut happens in buildHomeData.
  const from = dayToPayloadDate(addDays(today, -1))
  // overrideAccess: false → visitors get exactly what the collections' read access allows
  // (published documents only, no editor-only fields).
  const common = { overrideAccess: false, depth: 1 } as const

  const [site, concerts, holds, releases, videos, members] = await Promise.all([
    payload.findGlobal({ slug: 'site', ...common }),
    payload.find({ collection: 'concerts', ...common, where: { date: { greater_than_equal: from } }, sort: 'date', limit: 200 }),
    payload.find({
      collection: 'availability',
      ...common,
      depth: 0,
      where: { date: { greater_than_equal: from } },
      sort: 'date',
      limit: 500,
      select: { date: true, state: true },
    }),
    payload.find({ collection: 'releases', ...common, sort: '-releaseDate', limit: 1 }),
    payload.find({ collection: 'videos', ...common, sort: 'order', limit: 3 }),
    payload.find({ collection: 'members', ...common, sort: 'order', limit: 50 }),
  ])

  return buildHomeData({
    today,
    site,
    concerts: concerts.docs,
    holds: holds.docs,
    release: releases.docs[0] ?? null,
    videos: videos.docs,
    members: members.docs,
  })
}
