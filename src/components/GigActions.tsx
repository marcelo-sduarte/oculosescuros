'use client'
import { TICKET_STATUS } from '@/lib/constants'
import { fmt } from '@/lib/dates'
import { gigICS, icsFilename } from '@/lib/ics'
import type { Gig } from '@/lib/types'
import { useSiteUI } from './SiteUI'

function download(name: string, body: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }))
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** Ticket state pill + "Bilhetes" + "+ Cal" (.ics), as in holofote-family.js `actions`. */
export function GigActions({ gig, bandName }: { gig: Gig; bandName: string }) {
  const { toast } = useSiteUI()
  const s = TICKET_STATUS[gig.status]
  return (
    <div className="gig-act">
      <span className={`pill s-${gig.status}`}>{s.label}</span>
      {s.cta ? (
        gig.ticketUrl ? (
          <a className="act act-sun" href={gig.ticketUrl} target="_blank" rel="noopener noreferrer">
            Bilhetes
          </a>
        ) : (
          <button type="button" className="act act-sun" onClick={() =>
              toast(gig.demo ? 'Demonstração: aqui abre a bilheteira do promotor.' : 'Bilhetes com a banda: fale connosco pelo Instagram.')
            }>
            Bilhetes
          </button>
        )
      ) : null}
      <button
        type="button"
        className="act act-ics"
        aria-label={`Adicionar ${gig.city}, ${fmt.long(gig.date)}, ao calendário`}
        onClick={() => download(icsFilename(gig), gigICS(gig, bandName))}
      >
        + Cal
      </button>
    </div>
  )
}
