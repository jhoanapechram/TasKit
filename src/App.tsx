import { supabaseConfigured } from './lib/supabase'
import { STORAGE } from './lib/data'
import { useSession } from './lib/useSession'
import { Login } from './components/Login'
import { Workspace } from './components/Workspace'

// Login desactivado temporalmente: con STORAGE = 'local' se entra directo.
export default function App() {
  if (STORAGE === 'local') return <Workspace />
  return <WithAuth />
}

function WithAuth() {
  const { session, loading } = useSession()
  if (!supabaseConfigured) {
    return <p className="p-8 text-muted">Falta configurar Supabase (.env.local).</p>
  }
  if (loading) return null
  return session ? <Workspace session={session} /> : <Login />
}
