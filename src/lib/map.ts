/** Maps Payload documents to the plain view model. Only whitelisted fields reach the browser. */
import type { Availability, Concert, Media, Member as MemberDoc, Release as ReleaseDoc, Site, Video as VideoDoc } from '../payload-types'
import { GIG_TYPES, TICKET_STATUS, type GigType, type TicketStatus } from './constants'
import { addDays, dayInZone, isISODay } from './dates'
import type { BookingWindow, Credit, Gig, Hold, HomeData, Member, Photo, Release, SiteSettings, Video } from './types'

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null)

/** Media URLs are kept same-origin relative, whatever serverURL is configured. */
const rel = (url: string | null | undefined) => (url ? url.replace(/^https?:\/\/[^/]+/, '') : null)

export function mapCredit(m: Media): Credit | null {
  if (!m.illustrative && !str(m.author)) return null
  return {
    key: String(m.id),
    title: m.title,
    author: str(m.author),
    license: str(m.license),
    licenseUrl: str(m.licenseUrl),
    sourceUrl: str(m.sourceUrl),
    illustrative: Boolean(m.illustrative),
  }
}

export function mapPhoto(value: number | Media | null | undefined): Photo | null {
  if (!value || typeof value !== 'object') return null
  const large = rel(value.url)
  if (!large) return null
  const by = [str(value.author), str(value.license)].filter(Boolean).join(', ')
  const tag = value.illustrative ? ['Foto ilustrativa · não é a banda', by].filter(Boolean).join(' · ') : by ? `Foto · ${by}` : null
  return {
    src: rel(value.sizes?.card?.url) ?? large,
    srcLarge: large,
    width: value.width ?? null,
    height: value.height ?? null,
    alt: str(value.alt) ?? '',
    tag,
    credit: mapCredit(value),
  }
}

export function mapGig(c: Concert): Gig | null {
  if (!c.date) return null
  const type = (c.type in GIG_TYPES ? c.type : 'clube') as GigType
  const status = (c.ticketStatus in TICKET_STATUS ? c.ticketStatus : 'breve') as TicketStatus
  return {
    id: String(c.id),
    date: dayInZone(c.date),
    time: c.time,
    city: c.city,
    venue: c.venue,
    type,
    status,
    ticketUrl: str(c.ticketUrl),
    photo: mapPhoto(c.photo),
    demo: Boolean(c.demo),
  }
}

/** Deliberately ignores everything except day and state (internal notes never leave the server). */
export const mapHold = (a: Pick<Availability, 'date' | 'state'>): Hold | null =>
  a.date && (a.state === 'pre' || a.state === 'ocupado') ? { date: dayInZone(a.date), state: a.state } : null

export function mapRelease(r: ReleaseDoc): Release {
  return {
    title: r.title,
    kind: r.kind,
    demo: Boolean(r.demo),
    cover: mapPhoto(r.cover),
    tracks: (r.tracks ?? []).map((t) => ({ title: t.title, duration: str(t.duration) })),
    links: (r.links ?? []).map((l) => ({ label: l.label, url: str(l.url) })),
  }
}

export function mapVideo(v: VideoDoc): Video {
  return {
    id: String(v.id),
    title: v.title,
    meta: str(v.meta),
    thumbnail: mapPhoto(v.thumbnail),
    youtubeId: str(v.youtubeId),
    demo: Boolean(v.demo),
  }
}

export const mapMember = (m: MemberDoc): Member => ({
  id: String(m.id),
  name: m.name,
  role: m.role,
  group: m.group === 'tecnica' ? 'tecnica' : 'banda',
  photo: mapPhoto(m.photo),
})

export function mapSite(s: Partial<Site>): SiteSettings {
  return {
    bandName: str(s.bandName) ?? 'Óculos Escuros',
    season: str(s.season),
    heroLede: str(s.heroLede),
    heroImage: mapPhoto(s.heroImage),
    agendaNote: str(s.agendaNote),
    videoNote: str(s.videoNote),
    hireTitle: str(s.hireTitle) ?? 'Tem uma data\nem mente?',
    hireImage: mapPhoto(s.hireImage),
    formats: (s.formats ?? []).map((f) => ({ title: f.title, description: str(f.description), eventType: str(f.eventType) })),
    bookingIntro: str(s.bookingIntro),
    bookingImage: mapPhoto(s.bookingImage),
    bookingEmail: str(s.bookingEmail),
    bookingPhone: str(s.bookingPhone),
    pressEmail: str(s.pressEmail),
    socials: (s.socials ?? []).filter((x) => str(x.url)).map((x) => ({ label: x.label, url: x.url })),
    demoNotices: s.demoNotices !== false,
  }
}

export function bookingWindow(today: string, end: string | null | undefined): BookingWindow {
  const endDay = end ? dayInZone(end) : null
  const max = endDay && isISODay(endDay) && endDay > today ? endDay : addDays(today, 365 * 2)
  return { min: today, max }
}

export function collectCredits(photos: (Photo | null | undefined)[]): Credit[] {
  const seen = new Map<string, Credit>()
  for (const p of photos) if (p?.credit && !seen.has(p.credit.key)) seen.set(p.credit.key, p.credit)
  return [...seen.values()]
}

export function buildHomeData(input: {
  today: string
  site: Partial<Site>
  concerts: Concert[]
  holds: Pick<Availability, 'date' | 'state'>[]
  release: ReleaseDoc | null
  videos: VideoDoc[]
  members?: MemberDoc[]
}): HomeData {
  const site = mapSite(input.site)
  const gigs = input.concerts
    .map(mapGig)
    .filter((g): g is Gig => g !== null && g.date >= input.today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const holds = input.holds.map(mapHold).filter((h): h is Hold => h !== null && h.date >= input.today)
  const release = input.release ? mapRelease(input.release) : null
  const videos = input.videos.map(mapVideo).filter((v) => v.thumbnail)
  const members = (input.members ?? []).map(mapMember)
  const credits = collectCredits([
    site.heroImage,
    ...gigs.map((g) => g.photo),
    ...videos.map((v) => v.thumbnail),
    release?.cover,
    ...members.map((m) => m.photo),
    site.hireImage,
    site.bookingImage,
  ])
  return {
    today: input.today,
    site,
    gigs,
    holds,
    window: bookingWindow(input.today, input.site.bookingWindowEnd),
    release,
    videos,
    members,
    credits,
  }
}
