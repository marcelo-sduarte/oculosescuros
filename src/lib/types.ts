import type { GigType, HoldState, TicketStatus } from './constants'

/** Plain, serialisable shapes passed from the server page to client components. */

export type Credit = {
  key: string
  title: string
  author: string | null
  license: string | null
  licenseUrl: string | null
  sourceUrl: string | null
  illustrative: boolean
}

export type Photo = {
  /** ~1000px wide rendition (falls back to the original). */
  src: string
  /** Original upload (up to 2000px for the demo set). */
  srcLarge: string
  width: number | null
  height: number | null
  alt: string
  /** Short tag shown over the photo, e.g. "Foto ilustrativa · não é a banda · Autor, CC BY 2.0". */
  tag: string | null
  credit: Credit | null
}

export type Gig = {
  id: string
  /** YYYY-MM-DD in the band's timezone. */
  date: string
  time: string
  city: string
  venue: string
  type: GigType
  status: TicketStatus
  ticketUrl: string | null
  photo: Photo | null
  demo: boolean
}

export type Hold = { date: string; state: HoldState }

export type Release = {
  title: string
  kind: string
  demo: boolean
  cover: Photo | null
  tracks: { title: string; duration: string | null }[]
  links: { label: string; url: string | null }[]
}

export type Video = {
  id: string
  title: string
  meta: string | null
  thumbnail: Photo | null
  youtubeId: string | null
  demo: boolean
}

export type Member = { id: string; name: string; role: string; group: 'banda' | 'tecnica'; photo: Photo | null }

export type BookingFormat = { title: string; description: string | null; eventType: string | null }

export type SiteSettings = {
  bandName: string
  season: string | null
  heroLede: string | null
  heroImage: Photo | null
  agendaNote: string | null
  videoNote: string | null
  hireTitle: string
  hireImage: Photo | null
  formats: BookingFormat[]
  bookingIntro: string | null
  bookingImage: Photo | null
  bookingEmail: string | null
  bookingPhone: string | null
  pressEmail: string | null
  socials: { label: string; url: string }[]
  demoNotices: boolean
}

/** Earliest/latest day a visitor can pick in the availability check and booking form. */
export type BookingWindow = { min: string; max: string }

export type HomeData = {
  today: string
  site: SiteSettings
  gigs: Gig[]
  holds: Hold[]
  window: BookingWindow
  release: Release | null
  videos: Video[]
  members: Member[]
  credits: Credit[]
}
