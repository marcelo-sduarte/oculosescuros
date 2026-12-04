import { connection } from 'next/server'

import { Agenda } from '@/components/Agenda'
import { Band } from '@/components/Band'
import { Hire } from '@/components/Hire'
import { LiveScreen } from '@/components/LiveScreen'
import { Music } from '@/components/Music'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteNav } from '@/components/SiteNav'
import { SiteUIProvider } from '@/components/SiteUI'
import { Stage } from '@/components/Stage'
import { getHomeData } from '@/lib/site-data'

/** Homepage · design Ribalta (Holofote 09). Content comes from Payload on every request. */
export default async function HomePage() {
  // Render per request: content is edited in the CMS and "upcoming" depends on today's date.
  await connection()
  const { site, gigs, holds, window: bookingWindow, release, videos, members, credits, today } = await getHomeData()

  return (
    <SiteUIProvider site={site} gigs={gigs} holds={holds} window={bookingWindow}>
      <a className="skip" href="#agenda">
        Saltar para a agenda
      </a>
      <SiteNav bandName={site.bandName} />
      <main>
        <Stage site={site} next={gigs.slice(0, 3)} />
        <Agenda
          gigs={gigs}
          holds={holds}
          today={today}
          bandName={site.bandName}
          season={site.season}
          note={site.agendaNote}
          demo={site.demoNotices && gigs.some((g) => g.demo)}
          emptyLink={site.socials[0] ?? null}
        />
        <LiveScreen videos={videos} note={site.videoNote} />
        <Band members={members} />
        <Music release={release} />
        <Hire site={site} gigs={gigs} holds={holds} window={bookingWindow} />
      </main>
      <SiteFooter site={site} credits={credits} />
    </SiteUIProvider>
  )
}
