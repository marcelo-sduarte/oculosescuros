'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { DoorHeader, type DoorEvent } from './DoorHeader'

/** Logs in through Payload's own endpoint, which sets the session cookie, then reloads the page. */
export function StaffLogin({ event, needsCode = false }: { event: DoorEvent; needsCode?: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      })
      if (res.ok) {
        router.refresh()
        return
      }
      const body = (await res.json().catch(() => null)) as { errors?: { message?: string }[] } | null
      const msg = body?.errors?.[0]?.message ?? ''
      setError(
        /locked/i.test(msg)
          ? 'Conta bloqueada por 10 minutos depois de 5 tentativas erradas. Tente mais tarde.'
          : 'Email ou palavra-passe errados.',
      )
    } catch {
      setError('Sem ligação à internet. Verifique a rede e tente de novo.')
    } finally {
      setBusy(false)
    }
  }

  /** Second step for accounts with an authenticator app (payload-totp's endpoint sets the session). */
  async function submitCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const token = String(new FormData(e.currentTarget).get('token') ?? '').replace(/\D/g, '')
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/verify-totp', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const body = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null
      if (res.ok && body?.ok !== false) {
        router.refresh()
        return
      }
      setError(
        /locked|many/i.test(body?.message ?? '')
          ? 'Demasiados códigos errados. Conta bloqueada por 10 minutos.'
          : 'Código errado ou expirado. Use o código que está agora na app.',
      )
    } catch {
      setError('Sem ligação à internet. Verifique a rede e tente de novo.')
    } finally {
      setBusy(false)
    }
  }

  async function cancel() {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {})
    router.refresh()
  }

  if (needsCode) {
    return (
      <main className="app-shell">
        <DoorHeader event={event} />
        <section className="scanner-card login-card">
          <p className="eyebrow">VERIFICAÇÃO EM DOIS PASSOS</p>
          <h2>Código da app</h2>
          <p className="intro">Abra a app autenticadora (Google Authenticator, Microsoft Authenticator…) e escreva o código de 6 dígitos da Óculos Escuros.</p>
          <form onSubmit={submitCode} className="login-form">
            <label>
              Código
              <input name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus />
            </label>
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? 'A verificar…' : 'Confirmar'}
            </button>
          </form>
        </section>
        <footer>
          <p>
            <button className="link-button" type="button" onClick={cancel}>Entrar com outra conta</button>
          </p>
        </footer>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <DoorHeader event={event} />
      <section className="scanner-card login-card">
        <p className="eyebrow">ACESSO DA EQUIPA</p>
        <h2>Entrar</h2>
        <p className="intro">Use o email e a palavra-passe que a banda lhe deu.</p>
        <form onSubmit={submit} className="login-form">
          <label>
            Email
            <input name="email" type="email" autoComplete="username" required inputMode="email" />
          </label>
          <label>
            Palavra-passe
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? 'A entrar…' : 'Entrar'}
          </button>
        </form>
      </section>
      <footer>
        <p className="footer-small">Página reservada à equipa da Óculos Escuros.</p>
      </footer>
    </main>
  )
}
