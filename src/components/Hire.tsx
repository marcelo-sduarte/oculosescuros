'use client'
/** "Contratar": check a day against the agenda, then open the booking dialog with it (09). */
import { Fragment, useState } from 'react'

import { checkDate, defaultCheckDay } from '@/lib/availability'
import { fmt } from '@/lib/dates'
import type { BookingWindow, Gig, Hold, SiteSettings } from '@/lib/types'
import { Reveal } from './Reveal'
import { useSiteUI } from './SiteUI'

type Props = { site: SiteSettings; gigs: Gig[]; holds: Hold[]; window: BookingWindow }

export function Hire({ site, gigs, holds, window: win }: Props) {
  const { openBooking } = useSiteUI()
  const [day, setDay] = useState(() => defaultCheckDay(holds, win))
  const res = checkDate(day, { gigs, holds, window: win, demo: site.demoNotices })

  const canPrefill = res.ok && res.canRequest
  const label = canPrefill ? `Pedir ${parseInt(fmt.day(day), 10)} ${fmt.mon(day)}` : res.ok ? 'Pedir outro dia' : 'Pedir uma data'
  const go = (opener: HTMLElement | null) => openBooking(canPrefill ? { date: day } : undefined, opener)
  const lines = site.hireTitle.split(/\r?\n/)

  return (
    <section className="hire" id="contratar" aria-labelledby="hire-title">
      {site.hireImage ? <img className="hire-bg" src={site.hireImage.srcLarge} alt="" loading="lazy" /> : null}
      <div className="hire-inner">
        <p className="eyebrow">Contratar</p>
        <Reveal as="h2" className="hire-title" id="hire-title">
          {lines.map((l, i) => (
            <Fragment key={i}>
              {i > 0 ? <br /> : null}
              {l}
            </Fragment>
          ))}
        </Reveal>
        <form
          className="check"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            go(e.currentTarget.querySelector('button'))
          }}
        >
          <label htmlFor="check-date">Escolha um dia e veja se está livre</label>
          <div className="check-row">
            <input id="check-date" name="check" type="date" min={win.min} max={win.max} value={day} onChange={(e) => setDay(e.target.value)} aria-describedby="check-out" />
            <button className="btn btn-sun" type="button" onClick={(e) => go(e.currentTarget)}>
              {label}
            </button>
          </div>
          <p className={`check-out${res.ok ? ` is-${res.state}` : ''}`} id="check-out" aria-live="polite">
            {res.message}
          </p>
        </form>
        {site.formats.length ? (
          <ul className="formats" role="list">
            {site.formats.map((f, i) => (
              <li key={`${f.title}-${i}`}>
                <button type="button" className="fmt" onClick={(e) => openBooking(f.eventType ? { tipo: f.eventType } : undefined, e.currentTarget)}>
                  <strong>{f.title}</strong>
                  {f.description ? <span>{f.description}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {site.hireImage?.tag ? <p className="photo-tag">{site.hireImage.tag}</p> : null}
    </section>
  )
}
