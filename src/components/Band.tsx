import type { Member } from '@/lib/types'
import { Reveal } from './Reveal'

/** "A banda": who plays what, then the sound crew. Order comes from the CMS. */
export function Band({ members }: { members: Member[] }) {
  if (!members.length) return null
  const band = members.filter((m) => m.group === 'banda')
  const crew = members.filter((m) => m.group === 'tecnica')
  return (
    <section className="band" id="banda" aria-labelledby="band-title">
      <header className="band-head">
        <p className="eyebrow">A banda</p>
        <Reveal as="h2" className="band-title" id="band-title">
          Quem sobe ao palco
        </Reveal>
      </header>
      <ul className="band-grid">
        {band.map((m) => (
          <li key={m.id} className="band-card">
            {m.photo ? <img src={m.photo.src} alt={m.photo.alt} loading="lazy" /> : null}
            <span className="band-role">{m.role}</span>
            <strong className="band-name">{m.name}</strong>
          </li>
        ))}
      </ul>
      {crew.length ? (
        <p className="band-crew">
          <span className="band-role">Equipa técnica</span>{' '}
          {crew.map((m, i) => (
            <span key={m.id}>
              {i > 0 ? ' · ' : ''}
              <strong>{m.name}</strong> <span className="muted">({m.role.toLowerCase()})</span>
            </span>
          ))}
        </p>
      ) : null}
    </section>
  )
}
