import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from '../lib/storeContext'
import { href, type Route } from '../lib/router'
import type { Theme } from '../lib/useTheme'
import { STORAGE } from '../lib/backend'
import { Hanko } from './Kit'
import { Icon, type IconName } from './Icon'
import { ThemeToggle, SoundToggle } from './ui'
import { btn } from '../lib/styles'

const NAV: { route: Route; label: string; icon: IconName }[] = [
  { route: { name: 'home' }, label: 'Inicio', icon: 'home' },
  { route: { name: 'calendar' }, label: 'Calendario', icon: 'calendar' },
  { route: { name: 'tasks' }, label: 'Tareas', icon: 'list' },
  { route: { name: 'areas' }, label: 'Áreas', icon: 'layers' },
]
const isActive = (cur: Route, r: Route) => cur.name === r.name || (r.name === 'areas' && cur.name === 'area')

export function Shell({ route, theme, setTheme, title, children }: {
  route: Route; theme: Theme; setTheme: (t: Theme) => void; title: string; children: ReactNode
}) {
  const { openEditor } = useStore()

  // Atajo: N para crear
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !document.querySelector('[role=dialog]')) {
        e.preventDefault(); openEditor({})
      }
    }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  }, [openEditor])

  return (
    <div className="min-h-screen md:flex">
      <Sidebar route={route} />
      <div className="min-w-0 flex-1 pb-24 md:pb-10">
        {/* Barra superior */}
        <header className="sticky top-0 z-30 border-b border-line/0 bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
          <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-3 px-4 sm:px-6 lg:px-10">
            <a href="#/" className="flex items-center gap-2 md:hidden" aria-label="TasKit, inicio"><Hanko className="h-8 w-8" /></a>
            <h1 className={`font-display text-lg font-medium md:text-xl ${route.name === 'home' ? 'sr-only' : ''}`}>{title}</h1>
            <div className="ml-auto flex items-center gap-1.5">
              <button onClick={() => openEditor({})} className={`${btn.primary} max-sm:hidden`}>
                <Icon name="plus" className="h-4 w-4" />Nueva<kbd className="ml-1 hidden rounded border border-paper/30 px-1 text-[10px] font-normal opacity-60 lg:inline">N</kbd>
              </button>
              <SoundToggle />
              <ThemeToggle theme={theme} onChange={setTheme} />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10">{children}</main>
      </div>
      <TabBar route={route} />
    </div>
  )
}

function Sidebar({ route }: { route: Route }) {
  const { areas, items, addArea } = useStore()
  const [name, setName] = useState('')
  const pending = (id: string) => items.filter((i) => i.area_id === id && !i.done).length
  return (
    <aside className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-panel/60 md:flex md:w-[76px] lg:w-[248px]" aria-label="Navegación">
      <a href="#/" className="flex h-16 items-center gap-2.5 px-5 lg:px-6" aria-label="TasKit, inicio">
        <Hanko className="h-8 w-8 shrink-0" />
        <span className="hidden font-display text-xl font-semibold tracking-tight lg:inline">TasKit</span>
      </a>

      <nav className="mt-4 space-y-0.5 px-3">
        {NAV.map((n) => {
          const on = isActive(route, n.route)
          return (
            <a key={n.label} href={href(n.route)} aria-current={on ? 'page' : undefined} title={n.label}
              className={`relative flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm transition-colors duration-150 max-lg:justify-center ${
                on ? 'bg-surface font-medium text-ink' : 'text-muted hover:bg-surface/70 hover:text-ink'}`}>
              {on && <span aria-hidden className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r bg-accent" />}
              <Icon name={n.icon} />
              <span className="hidden lg:inline">{n.label}</span>
            </a>
          )
        })}
      </nav>

      {/* Áreas (boceto: lista a la izquierda) */}
      <div className="mt-8 min-h-0 flex-1 overflow-y-auto px-3">
        <p className="eyebrow mb-2 hidden px-3 lg:block">Áreas</p>
        <ul className="space-y-0.5">
          {areas.map((a) => {
            const on = route.name === 'area' && route.id === a.id
            const n = pending(a.id)
            return (
              <li key={a.id}>
                <a href={href({ name: 'area', id: a.id })} title={a.name} aria-current={on ? 'page' : undefined}
                  className={`flex h-9 items-center gap-3 rounded-[10px] px-3 text-sm transition-colors max-lg:justify-center ${on ? 'bg-surface text-ink' : 'text-muted hover:bg-surface/70 hover:text-ink'}`}>
                  <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: a.color }} />
                  <span className="hidden flex-1 truncate lg:inline">{a.name}</span>
                  {n > 0 && <span className="hidden text-xs tabular-nums text-muted lg:inline">{n}</span>}
                </a>
              </li>
            )
          })}
        </ul>
        <form className="mt-1 hidden lg:block" onSubmit={async (e) => { e.preventDefault(); const v = name.trim(); if (!v) return; const a = await addArea(v); setName(''); if (a) location.hash = href({ name: 'area', id: a.id }) }}>
          <label htmlFor="side-area" className="sr-only">Nueva área</label>
          <div className="flex h-9 items-center gap-3 rounded-[10px] px-3 text-sm text-muted focus-within:bg-surface">
            <Icon name="plus" className="h-3.5 w-3.5" />
            <input id="side-area" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nueva área"
              className="w-full bg-transparent text-ink outline-none placeholder:text-muted" />
          </div>
        </form>
      </div>

      <p className="hidden px-6 py-5 text-[11px] leading-relaxed text-muted lg:block">
        {STORAGE === 'local' ? 'Tus datos se guardan en este navegador.' : 'Sincronizado con tu cuenta.'}
      </p>
    </aside>
  )
}

function TabBar({ route }: { route: Route }) {
  const { openEditor } = useStore()
  const tabs = [NAV[0], NAV[1], null, NAV[2], NAV[3]]
  return (
    <nav aria-label="Navegación" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <div className="grid h-16 grid-cols-5">
        {tabs.map((n, i) => n ? (
          <a key={n.label} href={href(n.route)} aria-current={isActive(route, n.route) ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] ${isActive(route, n.route) ? 'text-ink' : 'text-muted'}`}>
            <Icon name={n.icon} className="h-5 w-5" />{n.label}
          </a>
        ) : (
          <div key={i} className="flex items-center justify-center">
            <button onClick={() => openEditor({})} aria-label="Nueva actividad"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-white shadow-1 transition-transform active:scale-95">
              <Icon name="plus" className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
        ))}
      </div>
    </nav>
  )
}
