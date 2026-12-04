import type { ReactNode } from 'react'

export type DoorEvent = { name: string; label: string }

export function DoorHeader({ event, children }: { event: DoorEvent; children?: ReactNode }) {
  return (
    <header className="topbar">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="band-logo" src="/brand/logo-320.png" alt="" width={66} height={66} />
      <div>
        <p className="eyebrow">CONTROLO DE ENTRADA</p>
        <h1>Óculos Escuros</h1>
        <p className="event-subtitle">{event.label}</p>
      </div>
      {children}
    </header>
  )
}
