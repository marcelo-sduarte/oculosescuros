'use client'

import type { Html5Qrcode } from 'html5-qrcode'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'

import type { CheckIn, DoorStats } from '@/lib/tickets'
import { DoorHeader, type DoorEvent } from './DoorHeader'

type View = { kind: 'neutral' | 'valid' | 'invalid' | 'test'; symbol: string; title: string; detail: string }

const READY: View = { kind: 'neutral', symbol: 'QR', title: 'Pronto para validar', detail: 'A primeira leitura válida regista a entrada.' }
const READER_ID = 'reader'
const POLL_MS = 10_000

const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat('pt-PT', { timeStyle: 'medium', timeZone: 'Europe/Lisbon' }).format(new Date(iso))
const dateTimeLabel = (iso: string) =>
  new Intl.DateTimeFormat('pt-PT', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'Europe/Lisbon' }).format(new Date(iso))

function viewFor(r: CheckIn): View {
  switch (r.kind) {
    case 'valid':
      return { kind: 'valid', symbol: 'OK', title: 'ENTRADA AUTORIZADA', detail: `Ingresso Nº ${r.number} validado às ${timeLabel(r.at)}.` }
    case 'used':
      return {
        kind: 'invalid',
        symbol: 'USADO',
        title: 'INGRESSO JÁ UTILIZADO',
        detail: `Nº ${r.number} já entrou em ${dateTimeLabel(r.at)}${r.by ? ` (lido por ${r.by})` : ''}. Não deixar entrar de novo.`,
      }
    case 'invalid':
      return { kind: 'invalid', symbol: 'NÃO', title: 'INGRESSO INVÁLIDO', detail: 'Este QR não pertence à lista oficial de ingressos.' }
    case 'test':
      return { kind: 'test', symbol: 'TESTE', title: 'Leitor a funcionar', detail: 'Código de teste. Nenhuma entrada foi registada.' }
    case 'empty':
      return { kind: 'invalid', symbol: '!', title: 'QR vazio', detail: 'Leia de novo o código do ingresso.' }
  }
}

const buzz = (kind: View['kind']) => {
  try {
    navigator.vibrate?.(kind === 'valid' ? 120 : kind === 'invalid' ? [80, 60, 80, 60, 200] : 0)
  } catch {}
}

export function DoorScanner({
  event,
  staffName,
  editor,
  initialStats,
}: {
  event: DoorEvent
  staffName: string
  editor: boolean
  initialStats: DoorStats
}) {
  const router = useRouter()
  const [stats, setStats] = useState(initialStats)
  const [view, setView] = useState<View>(READY)
  const [scanning, setScanning] = useState(false)
  const [busy, setBusy] = useState(false)
  const [online, setOnline] = useState(true)
  const scanner = useRef<Html5Qrcode | null>(null)
  const lock = useRef(false)

  const sessionEnded = useCallback(() => {
    setView({ kind: 'invalid', symbol: '!', title: 'Sessão terminada', detail: 'Entre de novo para continuar.' })
    router.refresh()
  }, [router])

  // Every phone at the door polls the shared counters.
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    const timer = setInterval(async () => {
      if (document.hidden) return
      try {
        const res = await fetch('/portaria/estado', { cache: 'no-store' })
        if (res.status === 401) return sessionEnded()
        if (res.ok) setStats(((await res.json()) as { stats: DoorStats }).stats)
      } catch {}
    }, POLL_MS)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [sessionEnded])

  const stop = useCallback(async () => {
    const s = scanner.current
    if (s?.isScanning) {
      try {
        await s.stop()
      } catch {}
    }
    setScanning(false)
  }, [])

  useEffect(() => () => void stop(), [stop])

  const validate = useCallback(
    async (code: string) => {
      setBusy(true)
      setView({ kind: 'neutral', symbol: '…', title: 'A validar…', detail: 'Aguarde a resposta do servidor.' })
      try {
        const res = await fetch('/portaria/validar', {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code }),
        })
        if (res.status === 401) return sessionEnded()
        if (!res.ok) throw new Error(String(res.status))
        const body = (await res.json()) as { result: CheckIn; stats: DoorStats }
        const v = viewFor(body.result)
        setStats(body.stats)
        setView(v)
        buzz(v.kind)
      } catch {
        const v: View = {
          kind: 'invalid',
          symbol: '!',
          title: 'Sem resposta do servidor',
          detail: 'A entrada NÃO foi registada. Verifique a internet e leia o mesmo QR de novo.',
        }
        setView(v)
        buzz(v.kind)
      } finally {
        setBusy(false)
      }
    },
    [sessionEnded],
  )

  async function start() {
    if (scanning || busy) return
    if (!window.isSecureContext) {
      setView({ kind: 'invalid', symbol: '!', title: 'Ligação não segura', detail: 'A câmara só funciona num endereço https://.' })
      return
    }
    try {
      setBusy(true)
      const { Html5Qrcode } = await import('html5-qrcode')
      document.getElementById(READER_ID)!.innerHTML = ''
      scanner.current = new Html5Qrcode(READER_ID, { verbose: false })
      await scanner.current.start(
        { facingMode: 'environment' },
        { fps: 12, qrbox: { width: 230, height: 230 }, aspectRatio: 1 },
        async (text) => {
          if (lock.current) return
          lock.current = true
          await stop()
          await validate(text)
          lock.current = false
        },
        () => {},
      )
      setScanning(true)
      setView({ kind: 'neutral', symbol: 'SCAN', title: 'Câmara ativa', detail: 'Aponte para o QR Code do separador branco.' })
    } catch (err) {
      setScanning(false)
      const msg = err instanceof Error ? err.message : String(err)
      setView({ kind: 'invalid', symbol: '!', title: 'Não foi possível abrir a câmara', detail: `${msg} Confirme a permissão da câmara no navegador.` })
    } finally {
      setBusy(false)
    }
  }

  async function fromPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    await stop()
    try {
      const { Html5Qrcode } = await import('html5-qrcode')
      document.getElementById(READER_ID)!.innerHTML = ''
      const reader = new Html5Qrcode(READER_ID, { verbose: false })
      const text = await reader.scanFile(file, false)
      reader.clear()
      await validate(text)
    } catch {
      setView({ kind: 'invalid', symbol: '!', title: 'QR não encontrado na fotografia', detail: 'Tire uma fotografia mais nítida, com o código inteiro e sem reflexos.' })
    }
  }

  async function logout() {
    await stop()
    await fetch('/api/users/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {})
    router.refresh()
  }

  const remaining = Math.max(stats.total - stats.checkedIn, 0)

  return (
    <main className="app-shell">
      <DoorHeader event={event}>
        <span className={`offline-pill${online ? '' : ' is-offline'}`}>{online ? 'Online' : 'Sem rede'}</span>
      </DoorHeader>

      <section className="stats" aria-label="Resumo de ingressos">
        <article className="stat-card"><span>Total</span><strong>{stats.total}</strong></article>
        <article className="stat-card stat-valid"><span>Entraram</span><strong>{stats.checkedIn}</strong></article>
        <article className="stat-card"><span>Por entrar</span><strong>{remaining}</strong></article>
      </section>

      <section className="scanner-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LEITURA DO QR CODE</p>
            <h2>Validar ingresso</h2>
          </div>
          <span className="device-tag">Vários telemóveis</span>
        </div>
        <p className="intro">
          Toque em <b>Abrir câmara</b> e aponte para o QR Code no separador branco do ingresso.
        </p>
        <div id={READER_ID} className="reader" aria-label="Leitor de QR Code">
          <div className="reader-placeholder">
            <div className="scan-frame"><span /></div>
            <p>A câmara aparece aqui</p>
          </div>
        </div>
        <div className="controls">
          <button className="btn btn-primary" type="button" onClick={start} disabled={scanning || busy}>
            {view.kind === 'neutral' && !scanning && view === READY ? 'Abrir câmara' : 'Abrir câmara / Ler próximo'}
          </button>
          <button className="btn btn-secondary" type="button" onClick={stop} disabled={!scanning}>
            Parar leitura
          </button>
        </div>

        <div className={`result result-${view.kind}`} role="status" aria-live="polite">
          <span className="result-symbol">{view.symbol}</span>
          <div>
            <strong>{view.title}</strong>
            <p>{view.detail}</p>
          </div>
        </div>
      </section>

      <section className="tools-card">
        <h2>Últimas entradas</h2>
        {stats.recent.length === 0 ? (
          <p>Ainda ninguém entrou.</p>
        ) : (
          <ul className="recent">
            {stats.recent.map((r) => (
              <li key={r.number}>
                <b>Nº {r.number}</b>
                <span>{timeLabel(r.at)}</span>
                <span className="recent-by">{r.by ?? ''}</span>
              </li>
            ))}
          </ul>
        )}
        <details className="photo-fallback">
          <summary>Problemas com a câmara? Ler o QR de uma fotografia</summary>
          <p>Escolha uma fotografia nítida do QR Code.</p>
          <input type="file" accept="image/*" capture="environment" onChange={fromPhoto} />
        </details>
        {editor && (
          <div className="controls controls-wrap admin-tools">
            <a className="btn btn-secondary" href="/portaria/entradas.csv">Exportar entradas (CSV)</a>
            <a className="btn btn-secondary" href="/admin/collections/tickets">Ingressos no /admin</a>
            <a className="btn btn-secondary" href="/admin/collections/users">Contas da portaria</a>
          </div>
        )}
      </section>

      <footer>
        <p>
          Ligado como <b>{staffName}</b>.{' '}
          <button className="link-button" type="button" onClick={logout}>Sair</button>
        </p>
        <p className="footer-small">
          As entradas ficam no servidor do site, por isso vários telemóveis podem ler ao mesmo tempo e um ingresso só entra uma vez. Precisa de internet na porta. Só se guarda o número do ingresso, a hora e quem leu.
        </p>
      </footer>
    </main>
  )
}
