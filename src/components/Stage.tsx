'use client'
/**
 * Ribalta hero: three conic-gradient spotlights reveal the colour of the photo; the centre beam
 * follows the pointer horizontally (fine pointers, motion allowed). "Parar luzes" pauses the sweep.
 */
import { type CSSProperties, useEffect, useRef, useState } from 'react'

import { TICKET_STATUS } from '@/lib/constants'
import { fmt } from '@/lib/dates'
import type { Gig, SiteSettings } from '@/lib/types'
import { BookButton } from './SiteUI'
import { prefersReducedMotion } from './useReducedMotion'

/** Each word on its own row; letters light up one after another (row r starts 3 steps later). */
function Marquee({ name }: { name: string }) {
  const words = name.trim().split(/\s+/)
  return (
    <h1 className="marquee" aria-label={name}>
      {words.map((w, r) => (
        <span className="mq-row" aria-hidden="true" key={`${w}-${r}`}>
          {Array.from(w).map((ch, j) => (
            <b key={j} style={{ '--i': j + r * 3 } as CSSProperties}>
              {ch}
            </b>
          ))}
        </span>
      ))}
    </h1>
  )
}

export function Stage({ site, next }: { site: SiteSettings; next: Gig[] }) {
  const stage = useRef<HTMLElement>(null)
  const media = useRef<HTMLDivElement>(null)
  const [still, setStill] = useState(false)
  const stillRef = useRef(still)
  useEffect(() => {
    stillRef.current = still
  }, [still])

  useEffect(() => {
    const el = stage.current
    const m = media.current
    if (!el || !m || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return
    let aim = 0
    let want = 0
    let raf = 0
    const step = () => {
      aim += (want - aim) * 0.08
      m.style.setProperty('--aim', `${aim.toFixed(2)}deg`)
      raf = Math.abs(want - aim) > 0.05 ? requestAnimationFrame(step) : 0
    }
    const move = (e: PointerEvent) => {
      if (stillRef.current) return
      const b = el.getBoundingClientRect()
      want = -((e.clientX - b.left) / b.width - 0.5) * 50 // right of centre → negative angle
      if (!raf) raf = requestAnimationFrame(step)
    }
    const leave = () => {
      want = 0
      if (!raf) raf = requestAnimationFrame(step)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [])

  const hero = site.heroImage
  return (
    <section className={`stage${still ? ' is-still' : ''}`} id="topo" ref={stage}>
      <div className="stage-media" aria-hidden="true" ref={media}>
        {hero ? (
          <>
            <img className="st-dim" src={hero.srcLarge} width={hero.width ?? undefined} height={hero.height ?? undefined} alt="" fetchPriority="high" />
            <img className="st-lit" src={hero.srcLarge} width={hero.width ?? undefined} height={hero.height ?? undefined} alt="" />
          </>
        ) : null}
        <span className="st-haze" />
        <span className="st-truss">
          <i />
          <i />
          <i />
        </span>
      </div>

      <div className="stage-copy">
        <p className="kicker">
          <span className="live-dot" aria-hidden="true" /> Ao vivo{site.season ? ` · temporada ${site.season}` : ''}
        </p>
        <Marquee name={site.bandName} />
        {site.heroLede ? <p className="stage-lede">{site.heroLede}</p> : null}
        <div className="stage-ctas">
          <a className="btn btn-sun" href="#agenda">
            Ver as datas
          </a>
          <BookButton className="btn btn-line">Pedir uma data</BookButton>
        </div>
      </div>

      <aside className="rail" aria-labelledby="rail-title">
        <h2 className="rail-title" id="rail-title">
          Próximas datas
        </h2>
        <ol className="rail-list">
          {next.length ? (
            next.map((g) => (
              <li key={g.id}>
                <a className="rail-gig" href="#agenda">
                  <b>
                    {fmt.day(g.date)}
                    <small>
                      {fmt.mon(g.date)} · {fmt.wd(g.date)}
                    </small>
                  </b>
                  <strong>{g.city}</strong>
                  <span>
                    {g.venue} · {TICKET_STATUS[g.status].label}
                  </span>
                </a>
              </li>
            ))
          ) : (
            <li>
              <p className="rail-gig">
                <span>Novas datas em breve.</span>
              </p>
            </li>
          )}
        </ol>
        <a className="rail-all" href="#agenda">
          Agenda completa <span aria-hidden="true">→</span>
        </a>
      </aside>

      <button className="beam-toggle" type="button" aria-pressed={still} onClick={() => setStill(!still)}>
        {still ? 'Mover luzes' : 'Parar luzes'}
      </button>
      {hero?.tag ? <p className="photo-tag">{hero.tag}</p> : null}
    </section>
  )
}
