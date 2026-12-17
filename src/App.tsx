import { supabaseConfigured } from './lib/supabase'
import { useSession } from './lib/useSession'
import { Login } from './components/Login'
import { Workspace } from './components/Workspace'

export default function App() {
  const { session, loading } = useSession()

  if (!supabaseConfigured) {
    return (
      <div className="p-8 max-w-lg">
        <h1 className="text-xl font-semibold mb-2">Falta configurar Supabase</h1>
        <p className="text-neutral-600">
          Copia <code>.env.example</code> como <code>.env.local</code> y pega la URL y la clave anon de tu proyecto.
        </p>
      </div>
    )
  }
  if (loading) return null
  return session ? <Workspace session={session} /> : <Login />
}
