'use client'
import { useEffect, useState } from 'react'

import { BookButton } from './SiteUI'

const LEFT = [
  { href: '#agenda', label: 'Agenda' },
  { href: '#ao-vivo', label: 'Ao vivo' },
]
const RIGHT = [
  { href: '#banda', label: 'A banda' },
  { href: '#musica', label: 'Música' },
  { href: '#contratar', label: 'Contratar' },
]

/** Centred-logo navigation; turns solid after 60px of scroll. Below 1000px: logo left, menu + CTA right. */
export function SiteNav({ bandName }: { bandName: string }) {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 60)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const wide = window.matchMedia('(min-width: 1001px)')
    const reset = () => wide.matches && setOpen(false)
    window.addEventListener('keydown', close)
    wide.addEventListener('change', reset)
    return () => {
      window.removeEventListener('keydown', close)
      wide.removeEventListener('change', reset)
    }
  }, [open])
  const link = ({ href, label }: { href: string; label: string }) => (
    <li key={href}><a className="nav-link" href={href} onClick={() => setOpen(false)}>{label}</a></li>
  )
  return (
    <header className={`nav${solid ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
      <nav className="nav-row" aria-label="Principal">
        <ul className="nav-l">{LEFT.map(link)}</ul>
        <a className="nav-logo" href="#topo" aria-label={`${bandName}, início`} onClick={() => setOpen(false)}>
          <picture>
            <source srcSet="/brand/logo-320.webp" type="image/webp" />
            <img src="/brand/logo-320.png" width={320} height={268} alt="" />
          </picture>
        </a>
        <ul className="nav-r">{RIGHT.map(link)}</ul>
      </nav>
      <div className="nav-end">
        <button
          type="button"
          className="nav-menu"
          aria-expanded={open}
          aria-controls="nav-sheet"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav-menu-bars" aria-hidden="true" />
          {open ? 'Fechar' : 'Menu'}
        </button>
        <BookButton className="nav-cta">Pedir data</BookButton>
      </div>
      <ul className="nav-sheet" id="nav-sheet" aria-label="Secções" hidden={!open}>
        {[...LEFT, ...RIGHT].map(link)}
      </ul>
    </header>
  )
}
