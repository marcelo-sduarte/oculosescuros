'use client'
import { Fragment, useState } from 'react'

import type { Release } from '@/lib/types'
import { Reveal } from './Reveal'
import { useSiteUI } from './SiteUI'

/** Latest release: track list (visual only, no audio here) and a cover lit by a beam. */
export function Music({ release }: { release: Release | null }) {
  const { toast } = useSiteUI()
  const [current, setCurrent] = useState<number | null>(null)

  if (!release) {
    return (
      <section className="music" id="musica" aria-labelledby="rel-title">
        <div className="rel-copy">
          <p className="eyebrow">Música</p>
          <h2 className="rel-title" id="rel-title">
            Em breve
          </h2>
          <p className="stream">O primeiro lançamento aparece aqui.</p>
        </div>
      </section>
    )
  }

  const toggle = (i: number) => {
    const on = current !== i
    setCurrent(on ? i : null)
    if (on)
      toast(release.demo ? 'Demonstração sem áudio: aqui entra o leitor do Spotify/Bandcamp.' : 'Ouça este tema nas plataformas indicadas abaixo.')
  }
  const hasDemoLinks = release.links.some((l) => !l.url)
  const words = release.title.split(/\s+/)

  return (
    <section className="music" id="musica" aria-labelledby="rel-title">
      <div className="rel-copy">
        <p className="eyebrow">
          {release.kind}
          {release.demo ? ' · demo' : ''}
        </p>
        <h2 className="rel-title" id="rel-title">
          {release.title}
        </h2>
        {release.tracks.length ? (
          <ol className="trk">
            {release.tracks.map((t, i) => (
              <li key={`${t.title}-${i}`} className={current === i ? 'is-playing' : undefined}>
                <button type="button" aria-pressed={current === i} onClick={() => toggle(i)}>
                  <span className="t-n">{i + 1}</span>
                  <span className="t-name">{t.title}</span>
                  <span className="t-len">{t.duration ?? ''}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : null}
        {release.links.length ? (
          <p className="stream">
            Ouvir em{' '}
            {release.links.map((l, i) => (
              <Fragment key={`${l.label}-${i}`}>
                {i > 0 ? ' · ' : ''}
                {l.url ? (
                  <a href={l.url} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                ) : (
                  <span className="stream-demo">{l.label}</span>
                )}
              </Fragment>
            ))}
            {hasDemoLinks ? <span className="muted"> {release.demo ? '(links demo)' : '(em breve)'}</span> : null}
          </p>
        ) : null}
      </div>
      {release.cover ? (
        <Reveal className="rel-cover">
          <img src={release.cover.src} width={release.cover.width ?? undefined} height={release.cover.height ?? undefined} alt="" loading="lazy" />
          {/* Short titles stack one word per line; long ones wrap naturally in a smaller size. */}
          <span className={`rel-cover-t${words.length > 3 ? ' is-long' : ''}`}>
            {words.length > 3
              ? release.title
              : words.map((w, i) => (
                  <Fragment key={i}>
                    {i > 0 ? <br /> : null}
                    {w}
                  </Fragment>
                ))}
          </span>
        </Reveal>
      ) : null}
    </section>
  )
}
