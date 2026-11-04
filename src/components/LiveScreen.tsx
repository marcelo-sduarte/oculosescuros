'use client'
/**
 * "Ao vivo": a 21:9 screen with blurred ambient light behind it and three sessions.
 * Video façade: nothing loads until play. With a YouTube ID the privacy-enhanced embed opens;
 * without one (demo sessions) an honest note appears instead.
 */
import { useRef, useState } from 'react'

import type { Video } from '@/lib/types'
import { Reveal, useReveal } from './Reveal'
import { prefersReducedMotion } from './useReducedMotion'

export function LiveScreen({ videos, note }: { videos: Video[]; note: string | null }) {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [swapping, setSwapping] = useState(false)
  const [playerRef, shown] = useReveal<HTMLDivElement>()
  const noteRef = useRef<HTMLDivElement>(null)
  const v = videos[active]

  const pick = (i: number) => {
    if (i === active) return
    setSwapping(true)
    setTimeout(
      () => {
        setActive(i)
        setPlaying(false)
        setSwapping(false)
      },
      prefersReducedMotion() ? 0 : 260,
    )
  }

  const play = () => {
    setPlaying(true)
    if (!v.youtubeId) requestAnimationFrame(() => noteRef.current?.focus())
  }

  return (
    <section className={`screen${swapping ? ' is-swapping' : ''}`} id="ao-vivo" aria-labelledby="screen-title">
      {v?.thumbnail ? <img className="screen-glow" src={v.thumbnail.src} alt="" aria-hidden="true" /> : null}
      <header className="screen-head">
        <p className="eyebrow">Ao vivo</p>
        <Reveal as="h2" className="screen-title" id="screen-title">
          No ecrã grande
        </Reveal>
        {videos.length && note ? (
          <Reveal as="p" className="screen-note" delay={0.1}>
            {note}
          </Reveal>
        ) : null}
        {!videos.length ? <p className="screen-note">Os vídeos ao vivo aparecem aqui assim que forem publicados.</p> : null}
      </header>

      {v ? (
        <>
          <div
            ref={playerRef}
            data-reveal=""
            className={['player', shown && 'is-in', swapping && 'is-swapping', playing && 'is-playing'].filter(Boolean).join(' ')}
          >
            {playing && v.youtubeId ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0`}
                title={v.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <>
                {v.thumbnail ? (
                  <img
                    src={v.thumbnail.srcLarge}
                    width={v.thumbnail.width ?? undefined}
                    height={v.thumbnail.height ?? undefined}
                    alt={v.thumbnail.alt || v.title}
                    loading="lazy"
                  />
                ) : null}
                <button className="play" type="button" aria-expanded={playing} onClick={play}>
                  <span className="play-ico" aria-hidden="true" />
                  <span>
                    <strong>{v.title}</strong>
                    <small>
                      {[v.meta, v.demo ? 'demo' : null].filter(Boolean).join(' · ')}
                    </small>
                  </span>
                </button>
                <div data-video-note="" hidden={!playing} tabIndex={-1} ref={noteRef}>
                  <strong>{v.demo ? 'Vídeo de demonstração' : 'Vídeo em breve'}</strong>
                  <span>
                    {v.demo
                      ? 'Ainda não há vídeo ligado a esta sessão. No site final abre aqui o vídeo da banda (YouTube, modo sem cookies).'
                      : 'Este vídeo ainda não está disponível.'}
                  </span>
                </div>
                {v.thumbnail?.tag ? <span className="photo-tag">{v.thumbnail.tag}</span> : null}
              </>
            )}
          </div>
          {videos.length > 1 ? (
            <ul className="sessions" role="list">
              {videos.map((s, i) => (
                <li key={s.id}>
                  <button type="button" className="sess" aria-pressed={i === active} onClick={() => pick(i)}>
                    {s.thumbnail ? <img src={s.thumbnail.src} width={1000} alt="" loading="lazy" /> : null}
                    <span>
                      <strong>{s.title}</strong>
                      {s.meta ? <small>{s.meta}</small> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
    </section>
  )
}
