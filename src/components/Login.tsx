import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function Login() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const redirectTo = window.location.origin

  async function withGoogle() {
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
    if (error) setError(error.message)
  }

  async function withEmail(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } })
    setBusy(false)
    if (error) setError(error.message)
    else setSent(true)
  }

  const field = 'h-12 w-full rounded-xl border border-line bg-transparent px-4 text-base outline-none transition-colors duration-200 placeholder:text-muted focus:border-ink'

  return (
    <main className="min-h-full flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-10">
        <header className="space-y-3">
          <div className="h-12 w-12 rounded-full border-[1.5px] border-ink flex items-center justify-center">
            <svg viewBox="0 0 12 12" className="h-4 w-4" aria-hidden>
              <path d="M2.5 6.5 L5 9 L9.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">Taskit</h1>
          <p className="text-muted leading-relaxed">Tu organización académica, sin ruido.</p>
        </header>

        <div className="space-y-4">
          <button onClick={withGoogle}
            className="h-12 w-full rounded-xl bg-ink text-paper font-medium transition-opacity duration-200 hover:opacity-90">
            Entrar con Google
          </button>

          <div className="flex items-center gap-3 text-xs text-muted">
            <div className="h-px flex-1 bg-line" />o<div className="h-px flex-1 bg-line" />
          </div>

          {sent ? (
            <p className="rounded-xl bg-surface p-4 text-sm leading-relaxed" role="status">
              Te enviamos un enlace a <b>{email}</b>. Ábrelo para entrar.
            </p>
          ) : (
            <form onSubmit={withEmail} className="space-y-3">
              <label htmlFor="email" className="sr-only">Correo</label>
              <input id="email" type="email" required autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" className={field} />
              <button disabled={busy}
                className="h-12 w-full rounded-xl border border-line font-medium transition-colors duration-200 hover:bg-surface disabled:opacity-50">
                {busy ? 'Enviando…' : 'Recibir enlace por correo'}
              </button>
            </form>
          )}

          {error && <p className="text-sm text-red-700 dark:text-red-400" role="alert">{error}</p>}
        </div>
      </div>
    </main>
  )
}
