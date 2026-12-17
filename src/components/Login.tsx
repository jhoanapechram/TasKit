import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function Login() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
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
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } })
    if (error) setError(error.message)
    else setSent(true)
  }

  return (
    <div className="min-h-full flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Taskit</h1>
          <p className="text-neutral-500 mt-1">Tu organización académica, sin complicaciones.</p>
        </div>

        <button
          onClick={withGoogle}
          className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 py-2.5 font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
        >
          Entrar con Google
        </button>

        <div className="flex items-center gap-3 text-xs text-neutral-400">
          <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />o<div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
        </div>

        {sent ? (
          <p className="text-sm">Te enviamos un enlace a <b>{email}</b>. Ábrelo para entrar.</p>
        ) : (
          <form onSubmit={withEmail} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2.5 outline-none focus:border-neutral-900 dark:focus:border-neutral-300"
            />
            <button className="w-full rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 py-2.5 font-medium">
              Recibir enlace por correo
            </button>
          </form>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </div>
  )
}
