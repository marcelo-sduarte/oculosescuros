'use client'
/** Scroll reveal from round2.js: [data-reveal] fades up once when it enters the viewport. */
import { type CSSProperties, type ElementType, type ReactNode, useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from './useReducedMotion'

export function useReveal<T extends Element>() {
  const ref = useRef<T>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, shown] as const
}

type RevealProps = {
  as?: ElementType
  className?: string
  /** Transition delay in seconds (the prototype's --d). */
  delay?: number
  id?: string
  children: ReactNode
}

export function Reveal({ as: Tag = 'div', className, delay, id, children }: RevealProps) {
  const [ref, shown] = useReveal<HTMLElement>()
  const style = delay ? ({ '--d': `${delay}s` } as CSSProperties) : undefined
  return (
    <Tag ref={ref} id={id} data-reveal="" className={[className, shown && 'is-in'].filter(Boolean).join(' ') || undefined} style={style}>
      {children}
    </Tag>
  )
}
