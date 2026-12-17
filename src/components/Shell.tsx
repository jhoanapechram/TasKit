import { useEffect, type ReactNode } from 'react'
import { useStore } from '../lib/storeContext'
import { href, type Route } from '../lib/router'
import type { Theme } from '../lib/useTheme'
import { STORAGE } from '../lib/backend'
import { todayIso } from '../lib/dates'
import { Hanko } from './Kit'
import { Icon, type IconName } from './Icon'
import { ThemeToggle, SoundToggle } from './ui'
import { btn } from '../lib/styles'

const NAV: { route: Route; label: string; icon: IconName }[] = [
  { route: { name: 'home' }, label: 'Inicio', icon: 'home' },
  { route: { name: 'calendar' }, label: 'Calendario', icon: 'calendar' },
  { route: { name: 'areas' }, label: 'Áreas', icon: 'folder' },
]
const isActive = (cur: Route, r: Route) => cur.name === r.name || (r.name === 'areas' && cur.name === 'area')

// Colores y códigos de cada carpeta (como la foto de referencia)
const FOLDERS: Record<'home' | 'calendar' | 'areas', { code: string; tag: string; strip: string; ink: string }> = {
  home: { code: 'CODE_001 //', tag: 'ARCHIVE LOG', strip: '#e4ddcb', ink: '#1d1c1a' },
  calendar: { code: 'CODE_002 //', tag: 'SCHEDULE', strip: '#7d8899', ink: '#141414' },
  areas: { code: 'CODE_003 //', tag: 'FILES', strip: '#a8885f', ink: '#1d1c1a' },
}
const sectionOf = (r: Route) => (r.name === 'calendar' ? 'calendar' : r.name === 'areas' || r.name === 'area' ? 'areas' : 'home') as keyof typeof FOLDERS

export function Shell({ route, theme, setTheme, title, children }: {
  route: Route; theme: Theme; setTheme: (t: Theme) => void; title: string; children: ReactNode
}) {
  const { openEditor } = useStore()
  const active = sectionOf(route)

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

  const header = (
    <header className="sticky top-0 z-30 bg-paper/95">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <a href="#/" className="flex items-center gap-2 md:hidden" aria-label="TasKit, inicio"><Hanko className="h-8 w-8" /></a>
        <h1 className={`font-display text-xl font-extrabold uppercase md:text-2xl ${route.name === 'home' ? 'sr-only' : ''}`}>{title}</h1>
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={() => openEditor({})} className={`${btn.primary} max-sm:hidden`}>
            <Icon name="plus" className="h-4 w-4" />Agregar actividad<kbd className="code ml-1 hidden rounded border border-current/30 px-1.5 text-[10px] opacity-70 lg:inline">N</kbd>
          </button>
          <SoundToggle />
          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
      </div>
    </header>
  )

  return (
    <>
      {/* Escritorio: fila de carpetas verticales; la activa se abre */}
      <div className="cabinet-shell hidden h-screen overflow-hidden md:flex">
        <BrandStrip />
        {NAV.map((n, idx) => {
          const key = sectionOf(n.route)
          const f = FOLDERS[key]
          const on = key === active
          return (
            <div key={n.label} className={`cab ${on ? 'is-open' : ''}`} style={{ ['--strip' as string]: f.strip, ['--strip-ink' as string]: f.ink, zIndex: on ? 10 : 5 - idx }}>
              {on ? (
                <section aria-label={n.label} className="cab-body h-full overflow-y-auto pb-10">
                  <span aria-hidden className="cab-tab code">{f.code} {n.label.toUpperCase()}</span>
                  {header}
                  <main className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10">{children}</main>
                </section>
              ) : (
                <a href={href(n.route)} className="cab-strip" aria-label={`Abrir ${n.label}`}>
                  <span aria-hidden className="cab-strip-tab code">{f.code} {f.tag}</span>
                  <span className="cab-strip-name font-display">{n.label}</span>
                  <span aria-hidden className="code absolute bottom-5 left-1/2 -translate-x-1/2 [writing-mode:vertical-rl] opacity-60">FILE_0{idx + 1}//</span>
                </a>
              )}
            </div>
          )
        })}
      </div>

      {/* Celular */}
      <div className="min-h-screen pb-24 md:hidden">
        <header className="mob-head sticky top-0 z-30" style={{ backgroundColor: FOLDERS[active].strip, color: FOLDERS[active].ink }}>
          <div className="flex h-14 items-center gap-2 px-3">
            <a href="#/" aria-label="TasKit, inicio"><Hanko className="h-8 w-8" /></a>
            <div className="min-w-0 leading-tight">
              <p className="code text-[10px] opacity-70">{FOLDERS[active].code} {FOLDERS[active].tag}</p>
              <p className="truncate font-display text-[17px] font-extrabold uppercase">{route.name === 'home' ? 'TasKit' : title}</p>
            </div>
            <div className="ml-auto flex items-center gap-1"><SoundToggle /><ThemeToggle theme={theme} onChange={setTheme} /></div>
          </div>
        </header>
        <main className="mx-auto max-w-[1180px] px-4 sm:px-6">{children}</main>
        <TabBar route={route} />
      </div>
    </>
  )
}

/** Primera carpeta: el título de la app en vertical, como "GRID DAILY_01–05" */
function BrandStrip() {
  const { areas, items } = useStore()
  const t = todayIso(); const dd = t.slice(8), mm = t.slice(5, 7)
  const pending = items.filter((i) => !i.done).length
  return (
    <aside aria-label="Navegación" className="cab-brand relative flex w-[132px] shrink-0 flex-col items-center py-5 lg:w-[150px]">
      <a href="#/" aria-label="TasKit, inicio"><Hanko className="h-9 w-9" /></a>
      <span className="brand-title mt-6 font-display font-extrabold uppercase">TasKit Daily_{dd}–{mm}</span>
      <span className="code mt-auto text-center text-[10px] leading-relaxed opacity-75">{areas.length} áreas<br />{pending} pendientes<br />{STORAGE === 'local' ? 'local' : 'nube'}</span>
      <span aria-hidden className="code mt-3 opacity-60">FILE_00//</span>
    </aside>
  )
}

function TabBar({ route }: { route: Route }) {
  const { openEditor } = useStore()
  const tabs = [NAV[0], NAV[1], null, NAV[2]]
  return (
    <nav aria-label="Navegación" className="fixed inset-x-0 bottom-0 z-30 bg-[#2a2926] pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid h-16 grid-cols-4 items-end gap-1 px-1">
        {tabs.map((n, i) => n ? (
          <a key={n.label} href={href(n.route)} aria-current={isActive(route, n.route) ? 'page' : undefined}
            style={{ backgroundColor: FOLDERS[sectionOf(n.route)].strip, color: FOLDERS[sectionOf(n.route)].ink }}
            className={`mob-tab flex flex-col items-center justify-center gap-0.5 rounded-t-md text-[13px] font-bold uppercase transition-[height] ${isActive(route, n.route) ? 'h-16' : 'h-12 opacity-85'}`}>
            <span className="code text-[9px] opacity-70">{FOLDERS[sectionOf(n.route)].code.replace(' //', '')}</span>{n.label}
          </a>
        ) : (
          <div key={i} className="flex h-16 items-center justify-center">
            <button onClick={() => openEditor({})} aria-label="Agregar actividad"
              className="btn btn--primary h-12 w-12 p-0">
              <Icon name="plus" className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
        ))}
      </div>
    </nav>
  )
}
