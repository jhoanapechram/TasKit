import { supabaseConfigured } from './lib/supabase'
import { STORAGE } from './lib/backend'
import { useSession } from './lib/useSession'
import { StoreProvider } from './lib/store'
import { useStore } from './lib/storeContext'
import { useRoute } from './lib/router'
import { useTheme } from './lib/useTheme'
import { Login } from './components/Login'
import { Shell } from './components/Shell'
import { ItemEditor } from './components/ItemEditor'
import { ConfirmDialog, Toasts } from './components/Overlays'
import { Home } from './views/Home'
import { CalendarView } from './views/CalendarView'
import { TasksView } from './views/TasksView'
import { AreasView, AreaDetail } from './views/AreasView'

export default function App() {
  if (STORAGE === 'local') return <Main />
  return <WithAuth />
}

// Login desactivado temporalmente (STORAGE = 'local')
function WithAuth() {
  const { session, loading } = useSession()
  if (!supabaseConfigured) return <p className="p-8 text-muted">Falta configurar Supabase.</p>
  if (loading) return null
  return session ? <Main /> : <Login />
}

function Main() {
  return <StoreProvider><Routes /></StoreProvider>
}

function Routes() {
  const route = useRoute()
  const [theme, setTheme] = useTheme()
  const { areas } = useStore()
  const title = route.name === 'home' ? 'Inicio' : route.name === 'calendar' ? 'Calendario' : route.name === 'tasks' ? 'Tareas'
    : route.name === 'areas' ? 'Áreas' : areas.find((a) => a.id === route.id)?.name ?? 'Área'
  return (
    <>
      <Shell route={route} theme={theme} setTheme={setTheme} title={title}>
        <div key={route.name + (route.name === 'area' ? route.id : '')}>
          {route.name === 'home' && <Home />}
          {route.name === 'calendar' && <CalendarView />}
          {route.name === 'tasks' && <TasksView />}
          {route.name === 'areas' && <AreasView />}
          {route.name === 'area' && <AreaDetail id={route.id} />}
        </div>
      </Shell>
      <ItemEditor />
      <ConfirmDialog />
      <Toasts />
    </>
  )
}
