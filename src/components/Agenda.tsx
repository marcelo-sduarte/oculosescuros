'use client'
/** Season board: month-grouped list or month grid, with type filters (round2.js `calendar`, 09 layout). */
import { type CSSProperties, Fragment, useMemo, useState } from 'react'

import { type AgendaFilter, clampMonth, filterGigs, groupByMonth, monthCells, monthRange, shiftMonth } from '@/lib/agenda'
import { AGENDA_FILTERS, GIG_TYPES } from '@/lib/constants'
import { fmt, MONTH, WEEK_HEAD, ymIndex } from '@/lib/dates'
import type { Gig, Hold } from '@/lib/types'
import { GigActions } from './GigActions'
import { Reveal } from './Reveal'

type Props = {
  gigs: Gig[]
  holds: Hold[]
  today: string
  bandName: string
  season: string | null
  note: string | null
  demo: boolean
  emptyLink: { label: string; url: string } | null
}

export function Agenda({ gigs, holds, today, bandName, season, note, demo, emptyLink }: Props) {
  const [view, setView] = useState<'list' | 'month'>('list')
  const [filter, setFilter] = useState<AgendaFilter>('todos')
  const range = useMemo(() => monthRange(gigs, holds, today), [gigs, holds, today])
  const [ym, setYm] = useState(range.min)
  const [picked, setPicked] = useState<string | null>(null)

  const visible = filterGigs(gigs, filter)
  const groups = groupByMonth(visible)
  const cells = monthCells(ym, visible, holds)
  const monthGigs = cells.flatMap((c) => (c.kind === 'day' && c.gig ? [c.gig] : []))
  const detail = monthGigs.find((g) => g.id === picked) ?? monthGigs[0] ?? null

  const goMonth = (delta: number) => {
    setYm(clampMonth(shiftMonth(ym, delta), range))
    setPicked(null)
  }
  const typeLabel = (g: Gig) => GIG_TYPES[g.type]

  let i = 0
  return (
    <section className="board" id="agenda" data-view={view} aria-labelledby="agenda-title">
      <header className="board-head">
        <p className="eyebrow">
          {season ? `Temporada ${season}` : 'Concertos'}
          {demo ? ' · demo' : ''}
        </p>
        <Reveal as="h2" className="board-title" id="agenda-title">
          Agenda
        </Reveal>
        {note ? (
          <Reveal as="p" className="board-note" delay={0.1}>
            {note}
          </Reveal>
        ) : null}
      </header>

      {gigs.length === 0 ? (
        <p className="board-note board-empty">
          Ainda não há datas anunciadas.{' '}
          {emptyLink ? (
            <>
              Siga a banda no <a href={emptyLink.url} rel="noopener">{emptyLink.label}</a> para saber primeiro.
            </>
          ) : null}
        </p>
      ) : (
        <>
          <Reveal className="board-bar" delay={0.15}>
            <div className="seg" role="group" aria-label="Vista">
              {(['list', 'month'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                  {v === 'list' ? 'Lista' : 'Mês'}
                </button>
              ))}
            </div>
            <div className="filters" role="group" aria-label="Filtrar por tipo">
              {AGENDA_FILTERS.map((f) => (
                <button key={f.value} type="button" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>
                  {f.label}
                </button>
              ))}
            </div>
            <span className="cal-count" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'data' : 'datas'}
            </span>
          </Reveal>

          <ol className="rows" hidden={view !== 'list'}>
            {groups.length ? (
              groups.map((grp) => (
                <Fragment key={`${filter}-${grp.key}`}>
                  <li className="mo" aria-hidden="true">
                    {grp.label}
                  </li>
                  {grp.gigs.map((g) => (
                    <li className="row" style={{ '--i': i++ } as CSSProperties} key={`${filter}-${g.id}`}>
                      {g.photo ? <img className="row-ph" src={g.photo.src} alt="" loading="lazy" /> : null}
                      <div className="row-date">
                        {fmt.day(g.date)}
                        <small>
                          {fmt.mon(g.date)} · {fmt.wd(g.date)} · {g.time}
                        </small>
                      </div>
                      <div className="row-city">{g.city}</div>
                      <div className="row-venue">
                        <b>{g.venue}</b>
                        {typeLabel(g)}
                        {g.demo ? ' · demo' : ''}
                      </div>
                      <GigActions gig={g} bandName={bandName} />
                    </li>
                  ))}
                </Fragment>
              ))
            ) : (
              <li className="cal-empty">Sem datas deste tipo por agora. Experimente “Todos”.</li>
            )}
          </ol>

          <div className="month" hidden={view !== 'month'}>
            <div className="month-head">
              <button type="button" className="m-nav" aria-label="Mês anterior" onClick={() => goMonth(-1)} disabled={ymIndex(ym) <= ymIndex(range.min)}>
                ←
              </button>
              <h3 aria-live="polite">
                {MONTH[ym.m]} {ym.y}
              </h3>
              <button type="button" className="m-nav" aria-label="Mês seguinte" onClick={() => goMonth(1)} disabled={ymIndex(ym) >= ymIndex(range.max)}>
                →
              </button>
            </div>
            <div className="month-body">
              <div className="cal-grid">
                {WEEK_HEAD.map((w) => (
                  <span className="cal-wd" aria-hidden="true" key={w}>
                    {w}
                  </span>
                ))}
                {cells.map((c) =>
                  c.kind === 'pad' ? (
                    <span className="cal-pad" key={c.key} />
                  ) : c.gig ? (
                    <button
                      type="button"
                      key={c.key}
                      className={`cal-day has-gig t-${c.gig.type}`}
                      aria-pressed={detail?.id === c.gig.id}
                      aria-label={`${fmt.long(c.date)}: ${c.gig.venue}, ${c.gig.city}`}
                      onClick={() => setPicked(c.gig!.id)}
                    >
                      <span className="cal-n">{c.day}</span>
                      <span className="cal-tag">{c.gig.city}</span>
                    </button>
                  ) : (
                    <span key={c.key} className={`cal-day${c.hold ? ' is-hold' : ''}`} title={c.hold ? 'Data reservada' : undefined}>
                      <span className="cal-n">{c.day}</span>
                      {c.hold ? <span className="cal-tag">reservado</span> : null}
                    </span>
                  ),
                )}
              </div>
              <div className="month-detail" aria-live="polite">
                {detail ? (
                  <>
                    {detail.photo ? <img className="md-img" key={detail.id} src={detail.photo.src} alt="" loading="lazy" /> : null}
                    <div className="md-body">
                      <p className="eyebrow">
                        {fmt.long(detail.date)} · {detail.time}
                      </p>
                      <h4>{detail.city}</h4>
                      <p>
                        {detail.venue} · {typeLabel(detail)}
                        {detail.demo ? ' (demo)' : ''}
                      </p>
                      <GigActions gig={detail} bandName={bandName} />
                    </div>
                  </>
                ) : (
                  <p className="cal-empty">Sem concertos públicos neste mês. As datas marcadas “reservado” são eventos privados ou pré-reservas.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
