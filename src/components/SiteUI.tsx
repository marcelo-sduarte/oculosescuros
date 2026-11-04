'use client'
/** Page-wide client state: the toast and the booking dialog opener. */
import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'

import { BookingDialog, type BookingDialogHandle, type BookingPrefill } from './BookingDialog'
import type { BookingWindow, Gig, Hold, SiteSettings } from '@/lib/types'

type SiteUIValue = {
  toast: (message: string) => void
  openBooking: (prefill?: BookingPrefill, opener?: HTMLElement | null) => void
}

const Ctx = createContext<SiteUIValue | null>(null)

export function useSiteUI(): SiteUIValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSiteUI must be used inside <SiteUIProvider>')
  return v
}

type Props = {
  children: ReactNode
  site: SiteSettings
  gigs: Gig[]
  holds: Hold[]
  window: BookingWindow
}

export function SiteUIProvider({ children, site, gigs, holds, window: bookingWindow }: Props) {
  const [toastMsg, setToastMsg] = useState('')
  const [toastOn, setToastOn] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const dialog = useRef<BookingDialogHandle>(null)

  const toast = useCallback((message: string) => {
    setToastMsg(message)
    setToastOn(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToastOn(false), 2800)
  }, [])

  const openBooking = useCallback((prefill?: BookingPrefill, opener?: HTMLElement | null) => {
    dialog.current?.open(prefill, opener ?? (document.activeElement as HTMLElement | null))
  }, [])

  const value = useMemo(() => ({ toast, openBooking }), [toast, openBooking])

  return (
    <Ctx.Provider value={value}>
      {children}
      <BookingDialog ref={dialog} site={site} gigs={gigs} holds={holds} window={bookingWindow} />
      <div className={`oe-toast${toastOn ? ' is-on' : ''}`} role="status">
        {toastMsg}
      </div>
    </Ctx.Provider>
  )
}

/** A button that opens the booking dialog, optionally with a day or event type chosen. */
export function BookButton({
  className,
  children,
  prefill,
}: {
  className?: string
  children: ReactNode
  prefill?: BookingPrefill
}) {
  const { openBooking } = useSiteUI()
  return (
    <button type="button" className={className} onClick={(e) => openBooking(prefill, e.currentTarget)}>
      {children}
    </button>
  )
}
