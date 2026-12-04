'use client'
/**
 * "Pedido de data" dialog from prototype 09 (round2.js `booking` + `bookingMarkup`).
 * Nothing is sent: the last step shows a summary. If the band has a booking email in the CMS,
 * the visitor can open the request in their own email app (mailto:); otherwise it stays a demo.
 */
import { type ChangeEvent, type FormEvent, type Ref, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from 'react'

import { dateHint } from '@/lib/availability'
import {
  type BookingDraft,
  type BookingErrors,
  bookingMailto,
  bookingWhatsApp,
  emptyDraft,
  firstInvalid,
  STEP_LABELS,
  summaryRows,
  validateStep,
} from '@/lib/booking'
import { AUDIENCE_SIZES, EVENT_TYPES } from '@/lib/constants'
import type { BookingWindow, Gig, Hold, SiteSettings } from '@/lib/types'
import { prefersReducedMotion } from './useReducedMotion'

export type BookingPrefill = { date?: string | null; tipo?: string | null }
export type BookingDialogHandle = { open: (prefill?: BookingPrefill, opener?: HTMLElement | null) => void }

type Props = {
  ref?: Ref<BookingDialogHandle>
  site: SiteSettings
  gigs: Gig[]
  holds: Hold[]
  window: BookingWindow
}

type Phase = 'form' | 'preparing' | 'done'

export function BookingDialog({ ref, site, gigs, holds, window: win }: Props) {
  const dlg = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const successHeading = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<BookingDraft>(emptyDraft)
  const [errors, setErrors] = useState<BookingErrors>({})
  const [phase, setPhase] = useState<Phase>('form')
  const [closing, setClosing] = useState(false)
  const uid = useId().replace(/:/g, '')
  const id = (name: string) => `bk${uid}-${name}`
  const ctx = { gigs, holds, window: win }

  const focusField = useCallback((name: keyof BookingDraft) => {
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)
    el?.focus()
  }, [])

  const reset = () => {
    setDraft(emptyDraft())
    setErrors({})
    setStep(0)
    setPhase('form')
  }

  useImperativeHandle(ref, () => ({
    open(prefill, from) {
      opener.current = from ?? null
      const startFresh = phase === 'done'
      if (startFresh) reset()
      if (prefill?.date || prefill?.tipo) {
        setDraft((d) => ({
          ...(startFresh ? emptyDraft() : d),
          ...(prefill.date ? { data: prefill.date } : {}),
          ...(prefill.tipo ? { tipo: prefill.tipo } : {}),
        }))
        setErrors((e) => ({ ...e, ...(prefill.date ? { data: undefined } : {}), ...(prefill.tipo ? { tipo: undefined } : {}) }))
      }
      const d = dlg.current
      if (!d) return
      if (!d.open) d.showModal()
      document.documentElement.classList.add('has-modal')
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('fieldset:not([hidden]) input, fieldset:not([hidden]) select')?.focus())
    },
  }))

  const close = () => {
    const d = dlg.current
    if (!d) return
    if (prefersReducedMotion()) return d.close()
    setClosing(true)
    setTimeout(() => {
      setClosing(false)
      d.close()
    }, 220)
  }

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    const onClose = () => {
      document.documentElement.classList.remove('has-modal')
      opener.current?.focus()
    }
    d.addEventListener('close', onClose)
    return () => d.removeEventListener('close', onClose)
  }, [])

  useEffect(() => {
    if (phase === 'done') successHeading.current?.focus()
  }, [phase])

  const set = (name: keyof BookingDraft) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const t = e.target
    const value = t instanceof HTMLInputElement && t.type === 'checkbox' ? t.checked : t.value
    setDraft((d) => ({ ...d, [name]: value }))
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }))
  }

  const check = (s: number) => {
    const e = validateStep(s, draft, ctx)
    setErrors(e)
    const bad = firstInvalid(s, e)
    if (bad) focusField(bad)
    return !bad
  }

  const next = () => {
    if (!check(step)) return
    setStep(step + 1)
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('fieldset:not([hidden]) input')?.focus())
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (step < 2) return next()
    if (!check(2)) return
    setPhase('preparing')
    setTimeout(() => setPhase('done'), prefersReducedMotion() ? 200 : 900)
  }

  const hint = dateHint(draft.data, { gigs, holds, demo: site.demoNotices })
  const err = (name: keyof BookingDraft) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': id(`${name}-err`) } : {}
  const errText = (name: keyof BookingDraft) =>
    errors[name] ? (
      <p className="field-error" id={id(`${name}-err`)}>
        {errors[name]}
      </p>
    ) : null

  const email = site.bookingEmail
  const phone = site.bookingPhone
  const canSend = Boolean(email || phone)
  const via = [phone ? '“Enviar por WhatsApp”' : '', email ? '“Enviar por email”' : ''].filter(Boolean).join(' ou ')
  const fieldsetProps = (i: number) => ({ hidden: step !== i, className: step === i ? 'is-current' : undefined })

  return (
    <dialog
      ref={dlg}
      className={`bk-dialog${closing ? ' is-closing' : ''}`}
      id="booking"
      aria-labelledby="bk-title"
      onClick={(e) => e.target === dlg.current && close()}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="bk-wrap">
        <aside className="bk-side">
          {site.bookingImage ? <img src={site.bookingImage.src} alt="" loading="lazy" /> : null}
          <div>
            <p className="eyebrow">Pedido de data</p>
            <h2 id="bk-title">Conte-nos a festa.</h2>
            {site.bookingIntro ? <p>{site.bookingIntro}</p> : null}
          </div>
        </aside>
        <div className="bk-main">
          {phase !== 'done' ? (
            <>
              <ol className="bk-progress" aria-label="Passos do pedido">
                {STEP_LABELS.map((label, i) => (
                  <li key={label} className={i < step ? 'is-done' : i === step ? 'is-current' : undefined} aria-current={i === step ? 'step' : undefined}>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
              <form ref={formRef} className={`bk-form${phase === 'preparing' ? ' is-sending' : ''}`} noValidate onSubmit={submit} data-cur={step + 1}>
                <fieldset {...fieldsetProps(0)}>
                  <legend className="bk-legend">Que festa é?</legend>
                  <div className="fld fld-chips" role="radiogroup" aria-label="Tipo de evento" {...(errors.tipo ? { 'aria-describedby': id('tipo-err') } : {})}>
                    {EVENT_TYPES.map((t) => (
                      <label className="chip" key={t}>
                        <input type="radio" name="tipo" value={t} checked={draft.tipo === t} onChange={set('tipo')} {...err('tipo')} />
                        <span>{t}</span>
                      </label>
                    ))}
                    {errText('tipo')}
                  </div>
                  <div className="bk-row">
                    <div className="fld">
                      <label htmlFor={id('data')}>Data</label>
                      <input id={id('data')} name="data" type="date" min={win.min} max={win.max} value={draft.data} onChange={set('data')} required {...err('data')} />
                      <p className={`date-hint${hint.tone ? ` is-${hint.tone}` : ''}`} aria-live="polite">
                        {hint.text}
                      </p>
                      {errText('data')}
                    </div>
                    <div className="fld">
                      <label htmlFor={id('pub')}>Público previsto</label>
                      <select id={id('pub')} name="publico" value={draft.publico} onChange={set('publico')} required {...err('publico')}>
                        <option value="">Escolher…</option>
                        {AUDIENCE_SIZES.map((a) => (
                          <option key={a}>{a}</option>
                        ))}
                      </select>
                      {errText('publico')}
                    </div>
                  </div>
                  <div className="bk-actions">
                    <button type="button" className="bk-btn" onClick={next}>
                      Continuar
                    </button>
                  </div>
                </fieldset>

                <fieldset {...fieldsetProps(1)}>
                  <legend className="bk-legend">Onde vai ser?</legend>
                  <div className="bk-row">
                    <div className="fld">
                      <label htmlFor={id('local')}>Espaço ou recinto</label>
                      <input id={id('local')} name="local" autoComplete="off" placeholder="ex.: Praça Central" value={draft.local} onChange={set('local')} required {...err('local')} />
                      {errText('local')}
                    </div>
                    <div className="fld">
                      <label htmlFor={id('cidade')}>Cidade</label>
                      <input id={id('cidade')} name="cidade" autoComplete="address-level2" value={draft.cidade} onChange={set('cidade')} required {...err('cidade')} />
                      {errText('cidade')}
                    </div>
                  </div>
                  <div className="bk-row">
                    <div className="fld">
                      <label htmlFor={id('hora')}>Hora prevista</label>
                      <input id={id('hora')} name="hora" type="time" value={draft.hora} onChange={set('hora')} />
                    </div>
                    <div className="fld">
                      <label htmlFor={id('esp')}>Espaço</label>
                      <select id={id('esp')} name="espaco" value={draft.espaco} onChange={set('espaco')}>
                        <option>Exterior</option>
                        <option>Interior</option>
                        <option>Ainda não sei</option>
                      </select>
                    </div>
                  </div>
                  <div className="bk-actions">
                    <button type="button" className="bk-btn bk-ghost" onClick={() => setStep(0)}>
                      Voltar
                    </button>
                    <button type="button" className="bk-btn" onClick={next}>
                      Continuar
                    </button>
                  </div>
                </fieldset>

                <fieldset {...fieldsetProps(2)}>
                  <legend className="bk-legend">Como falamos consigo?</legend>
                  <div className="bk-row">
                    <div className="fld">
                      <label htmlFor={id('nome')}>Nome</label>
                      <input id={id('nome')} name="nome" autoComplete="name" value={draft.nome} onChange={set('nome')} required {...err('nome')} />
                      {errText('nome')}
                    </div>
                    <div className="fld">
                      <label htmlFor={id('email')}>Email</label>
                      <input id={id('email')} name="email" type="email" autoComplete="email" value={draft.email} onChange={set('email')} required {...err('email')} />
                      {errText('email')}
                    </div>
                  </div>
                  <div className="fld">
                    <label htmlFor={id('msg')}>
                      Mensagem <span className="opt">(opcional)</span>
                    </label>
                    <textarea id={id('msg')} name="mensagem" rows={3} placeholder="Duração, horário de montagem, se há palco e som…" value={draft.mensagem} onChange={set('mensagem')} />
                  </div>
                  <div className="fld fld-check">
                    <label>
                      <input type="checkbox" name="rgpd" checked={draft.rgpd} onChange={set('rgpd')} required {...err('rgpd')} /> Autorizo o contacto sobre este pedido.
                    </label>
                    {errText('rgpd')}
                  </div>
                  <div className="bk-actions">
                    <button type="button" className="bk-btn bk-ghost" onClick={() => setStep(1)}>
                      Voltar
                    </button>
                    <button type="submit" className="bk-btn bk-send" disabled={phase === 'preparing'}>
                      {phase === 'preparing' ? 'A preparar…' : 'Rever pedido'}
                    </button>
                  </div>
                </fieldset>
                <p className="bk-proto">
                  {canSend
                    ? `Este site não envia o pedido: no fim, pode abri-lo ${phone ? 'no WhatsApp' : ''}${phone && email ? ' ou ' : ''}${email ? 'na sua aplicação de email' : ''}.`
                    : 'Demonstração: nada sai do seu navegador.'}
                </p>
              </form>
            </>
          ) : (
            <div className="bk-success" role="status">
              <p className="bk-eyebrow">{canSend ? 'Resumo' : 'Simulação'}</p>
              <h3 ref={successHeading} tabIndex={-1}>
                {canSend ? 'Falta só enviar.' : 'Pedido preparado, não enviado.'}
              </h3>
              <p>
                {canSend
                  ? `${via} abre a conversa com este resumo, dirigido à banda${phone ? ` (${phone})` : ''}. O pedido só segue quando o enviar de lá.`
                  : 'A banda ainda não indicou um contacto de booking e este site não envia pedidos. Nada foi enviado.'}
              </p>
              <dl className="bk-summary">
                {summaryRows(draft).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="bk-actions">
                {phone ? (
                  <a className="bk-btn" href={bookingWhatsApp(phone, draft, site.bandName)} target="_blank" rel="noopener noreferrer">
                    Enviar por WhatsApp
                  </a>
                ) : null}
                {email ? (
                  <a className={`bk-btn${phone ? ' bk-ghost' : ''}`} href={bookingMailto(email, draft, site.bandName)}>
                    Enviar por email
                  </a>
                ) : null}
                <button
                  type="button"
                  className="bk-btn bk-ghost"
                  onClick={() => {
                    reset()
                    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('input')?.focus())
                  }}
                >
                  Fazer outro pedido
                </button>
              </div>
            </div>
          )}
        </div>
        <button type="button" className="bk-close" onClick={close} aria-label="Fechar pedido">
          ✕
        </button>
      </div>
    </dialog>
  )
}
