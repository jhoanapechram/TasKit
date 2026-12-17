// Vista principal. Estructura del boceto original:
// áreas a la izquierda + línea vertical, avatar, saludo, "open chart",
// píldora día/noche y "open calendar" a la derecha. Kit acompaña en el encabezado.
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, type Area, type Task } from '../lib/supabase'
import * as db from '../lib/data'
import { useTheme } from '../lib/useTheme'
import { useKitMood, kitLine } from '../lib/useKitMood'
import { ThemeToggle } from './ThemeToggle'
import { DisclosureButton } from './Disclosure'
import { Calendar } from './Calendar'
import { TaskRow } from './TaskRow'
import { MuteToggle } from './MuteToggle'
import { Kit, KitMark } from './Kit'
import { HeroScene } from './HeroScene'
import { playAdd, playAllDone, playComplete, playUncheck } from '../lib/sound'
import { celebrate } from '../lib/confetti'

// Paleta de áreas: suave, funciona en día y noche
const AREA_COLORS = ['#ff7a45', '#5cb85c', '#4aa8f0', '#8b7cf6', '#f5b82e', '#ef5d8f']
const PRIORITY_LABEL = ['Baja', 'Media', 'Alta'] as const

function greeting(d = new Date()) {
  const h = d.getHours()
  if (h < 12) return 'Good morning'
  if (h < 19) return 'Good afternoon'
  return 'Good evening'
}

function usePersisted(key: string, initial: boolean) {
  const [v, setV] = useState(() => {
    const s = localStorage.getItem(key)
    return s === null ? initial : s === '1'
  })
  useEffect(() => localStorage.setItem(key, v ? '1' : '0'), [key, v])
  return [v, setV] as const
}

export function Workspace({ session }: { session?: Session }) {
  const [areas, setAreas] = useState<Area[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [all, setAll] = useState<Task[]>([])
  const [newArea, setNewArea] = useState('')
  const [newTask, setNewTask] = useState('')
  const [due, setDue] = useState('')
  const [priority, setPriority] = useState<Task['priority']>(1)
  const [error, setError] = useState<string | null>(null)
  const [theme, setTheme] = useTheme()
  const [chartOpen, setChartOpen] = usePersisted('taskit-chart-open', true)
  const [calOpen, setCalOpen] = usePersisted('taskit-cal-open', true)
  const [refreshKey, setRefreshKey] = useState(0)
  const bump = () => setRefreshKey((k) => k + 1)
  const [settling, setSettling] = useState<Set<string>>(new Set())
  const [newIds, setNewIds] = useState<Set<string>>(new Set())

  const meta = (session?.user.user_metadata ?? {}) as { avatar_url?: string; full_name?: string; name?: string }
  const [name, setName] = useState(() => meta.full_name ?? meta.name ?? localStorage.getItem('taskit-name') ?? '')
  const [editingName, setEditingName] = useState(false)
  const firstName = name.trim().split(/\s+/)[0]

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : String(e))

  useEffect(() => {
    db.listAreas()
      .then((a) => {
        setAreas(a)
        setActiveId((cur) => cur ?? a[0]?.id ?? null)
      })
      .catch(fail)
  }, [])

  useEffect(() => {
    if (!activeId) return
    db.listTasks(activeId).then(setTasks).catch(fail)
  }, [activeId])

  useEffect(() => {
    db.listAllTasks().then(setAll).catch(fail)
  }, [refreshKey])

  const totalAll = all.length
  const pendingAll = all.filter((t) => !t.done).length
  const { mood, noteChange, noteDone } = useKitMood(pendingAll, totalAll)

  function saveName(v: string) {
    setName(v)
    localStorage.setItem('taskit-name', v)
    setEditingName(false)
  }

  async function addArea(e: React.FormEvent) {
    e.preventDefault()
    const n = newArea.trim()
    if (!n) return
    try {
      const area = await db.createArea(n, AREA_COLORS[areas.length % AREA_COLORS.length], areas.length)
      setAreas([...areas, area])
      setTasks([])
      setActiveId(area.id)
      setNewArea('')
      noteChange()
    } catch (e) { fail(e) }
  }

  async function removeArea(area: Area) {
    if (!confirm(`¿Borrar el área "${area.name}" y todas sus tareas?`)) return
    try {
      await db.deleteArea(area.id)
      const rest = areas.filter((a) => a.id !== area.id)
      setAreas(rest)
      if (activeId === area.id) {
        setActiveId(rest[0]?.id ?? null)
        setTasks([])
      }
      bump()
    } catch (e) { fail(e) }
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault()
    const title = newTask.trim()
    if (!title || !activeId) return
    try {
      const t = await db.createTask({ area_id: activeId, title, due_date: due || null, priority })
      setTasks([...tasks, t])
      setNewIds(new Set([t.id]))
      playAdd()
      noteChange()
      bump()
      setNewTask('')
      setDue('')
    } catch (e) { fail(e) }
  }

  async function toggle(t: Task) {
    const done = !t.done
    const next = tasks.map((x) => (x.id === t.id ? { ...x, done } : x))
    setTasks(next)
    if (done) {
      noteDone()
      const allDone = next.length > 1 && next.every((x) => x.done)
      if (allDone) {
        playAllDone()
        setTimeout(() => celebrate([active?.color ?? AREA_COLORS[0], ...AREA_COLORS]), 250)
      } else playComplete()
      setSettling((s) => new Set(s).add(t.id))
      setTimeout(() => setSettling((s) => { const n = new Set(s); n.delete(t.id); return n }), 900)
    } else {
      playUncheck()
      noteChange()
    }
    try { await db.setTaskDone(t.id, done); bump() } catch (e) {
      setTasks(tasks)
      fail(e)
    }
  }

  async function removeTask(t: Task) {
    try {
      await db.deleteTask(t.id)
      setTasks(tasks.filter((x) => x.id !== t.id))
      bump()
    } catch (e) { fail(e) }
  }

  const active = areas.find((a) => a.id === activeId)
  const done = tasks.filter((t) => t.done)
  const ordered = [...tasks.filter((t) => !t.done || settling.has(t.id)), ...tasks.filter((t) => t.done && !settling.has(t.id))]
  const progress = tasks.length ? done.length / tasks.length : 0
  const field = 'h-12 rounded-full border-2 border-transparent bg-surface px-5 text-[15px] font-medium outline-none transition-colors duration-200 placeholder:text-muted focus:border-accent'
  const night = theme === 'night'

  return (
    <div className="mx-auto flex min-h-full max-w-[1280px] flex-col gap-4 p-3 md:flex-row md:gap-5 md:p-5">
      {/* Áreas */}
      <aside aria-label="Áreas" className="shrink-0 rounded-[28px] bg-panel p-4 shadow-soft md:w-60 md:p-5">
        <div className="mb-4 flex items-center gap-2.5 px-1 md:mb-8">
          <KitMark className="h-10 w-10" />
          <span className="font-display text-[1.7rem] font-semibold tracking-tight">Tas<span className="text-accent">Kit</span></span>
        </div>
        <p className="mb-2 hidden px-2 font-display text-sm font-medium text-muted md:block">Mis áreas</p>
        <nav className="-mx-1 flex gap-1.5 overflow-x-auto pb-1 md:mx-0 md:flex-col md:overflow-visible">
          {areas.map((a) => {
            const on = a.id === activeId
            return (
              <div key={a.id} className="group relative flex shrink-0 items-center">
                <button
                  onClick={() => { if (!on) { setTasks([]); setActiveId(a.id) } }}
                  aria-current={on ? 'page' : undefined}
                  className={`flex min-h-12 flex-1 items-center gap-3 rounded-2xl py-1.5 pl-1.5 pr-4 text-left text-[15px] font-semibold transition-colors duration-200 md:pr-9 ${
                    on ? 'text-ink' : 'text-muted hover:bg-surface hover:text-ink'
                  }`}
                  style={on ? { background: `color-mix(in srgb, ${a.color} 16%, transparent)` } : undefined}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-base font-semibold text-white"
                    style={{ background: a.color }}>{a.name.charAt(0).toUpperCase()}</span>
                  <span className="truncate">{a.name}</span>
                </button>
                <button onClick={() => removeArea(a)} aria-label={`Borrar área ${a.name}`}
                  className="absolute right-1.5 hidden h-8 w-8 items-center justify-center rounded-full text-muted opacity-0 transition-opacity hover:text-ink group-hover:opacity-100 focus-visible:opacity-100 md:flex">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </div>
            )
          })}
          <form onSubmit={addArea} className="shrink-0 md:mt-1">
            <label htmlFor="new-area" className="sr-only">Nueva área</label>
            <div className="flex min-h-12 items-center gap-3 rounded-2xl border-2 border-dashed border-line py-1.5 pl-1.5 pr-3 focus-within:border-accent">
              <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-xl text-muted">+</span>
              <input id="new-area" value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="Nueva área"
                className="w-28 bg-transparent text-[15px] font-semibold text-ink outline-none placeholder:text-muted md:w-full" />
            </div>
          </form>
        </nav>
        {session && (
          <button onClick={() => supabase.auth.signOut()}
            className="mt-10 hidden min-h-11 px-2 text-xs text-muted transition-colors hover:text-ink md:block">
            Cerrar sesión
          </button>
        )}
      </aside>

      <main className="min-w-0 flex-1 space-y-5">
        {/* Encabezado del boceto, dentro de un paisaje ilustrado */}
        <header className="relative overflow-hidden rounded-[32px] shadow-soft">
          <HeroScene night={night} />
          <div className="relative grid min-h-[340px] grid-cols-[1fr_auto] gap-x-4 p-5 sm:p-8 lg:grid-cols-[1fr_auto_auto]">
            <div className="min-w-0 space-y-4">
              {editingName ? (
                <form onSubmit={(e) => { e.preventDefault(); saveName((e.currentTarget.elements.namedItem('n') as HTMLInputElement).value.trim()) }}>
                  <label htmlFor="n" className="sr-only">Tu nombre</label>
                  <input id="n" name="n" autoFocus defaultValue={name} placeholder="Tu nombre" onBlur={(e) => saveName(e.target.value.trim())}
                    className="h-14 w-48 rounded-full bg-panel px-5 font-semibold shadow-soft outline-none" />
                </form>
              ) : meta.avatar_url ? (
                <img src={meta.avatar_url} alt={name} referrerPolicy="no-referrer" className="h-14 w-14 rounded-full object-cover ring-4 ring-panel" />
              ) : (
                <button onClick={() => setEditingName(true)} title="Cambiar nombre"
                  aria-label={firstName ? `Perfil de ${firstName}, cambiar nombre` : 'Escribe tu nombre'}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-panel font-display text-2xl font-semibold text-accent shadow-soft ring-4 ring-panel/50 transition-transform hover:scale-105">
                  {firstName ? firstName.charAt(0).toUpperCase() : '+'}
                </button>
              )}
              <h1 className="font-display text-[2.5rem] font-semibold leading-[1.02] tracking-tight text-[#1f2340] dark:text-white md:text-[3.4rem]">
                {firstName ? <><span className="whitespace-nowrap">{greeting()},</span><br /><span className="text-accent">{firstName}!</span></> : `${greeting()}!`}
              </h1>
              <DisclosureButton open={chartOpen} onClick={() => setChartOpen(!chartOpen)} label="open chart" controls="chart" />
            </div>

            {/* Kit sobre la colina */}
            <figure className="col-span-2 row-start-2 flex items-end justify-center gap-2 self-end lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:flex-col-reverse lg:items-center lg:gap-0">
              <Kit mood={mood} size={176} className="-mb-3 shrink-0 drop-shadow-[0_6px_0_rgb(0_0_0/0.06)]" />
              <figcaption key={mood + pendingAll} aria-live="polite"
                className="bubble-in relative mb-24 max-w-[12.5rem] rounded-3xl bg-panel px-4 py-3 text-center text-sm font-semibold leading-snug text-ink shadow-soft lg:mb-1">
                {kitLine(mood, pendingAll, totalAll)}
                <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-panel max-lg:-left-1 max-lg:bottom-6 max-lg:translate-x-0" />
              </figcaption>
            </figure>

            <div className="col-start-2 row-start-1 flex flex-col items-end gap-4 lg:col-start-3">
              <div className="flex items-center gap-2">
                <MuteToggle />
                <ThemeToggle theme={theme} onChange={setTheme} />
              </div>
              <div className="hidden md:block md:pt-[6.4rem]">
                <DisclosureButton open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" side="right" controls="calendar" />
              </div>
            </div>
          </div>
        </header>
        <div className="md:hidden">
          <DisclosureButton open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" controls="calendar" />
        </div>

        {error && (
          <p role="alert" className="flex items-center justify-between gap-4 rounded-2xl bg-panel px-4 py-3 text-sm text-red-700 shadow-soft dark:text-red-300">
            {error}
            <button onClick={() => setError(null)} className="text-muted hover:text-ink" aria-label="Cerrar aviso">✕</button>
          </p>
        )}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <section id="chart" hidden={!chartOpen} className="min-w-0 flex-1 rounded-[28px] bg-panel p-5 shadow-soft md:p-7">
            {!active ? (
              <div className="flex flex-col items-center py-6 text-center">
                <Kit mood="calm" size={96} />
                <p className="mt-2 font-display text-2xl font-semibold">¡Empecemos!</p>
                <p className="mt-1 text-muted">Crea tu primera área: una materia, un proyecto…</p>
              </div>
            ) : (
              <div className="row-in space-y-5">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-semibold text-white"
                    style={{ background: active.color }}>{active.name.charAt(0).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-2xl font-semibold tracking-tight">{active.name}</h2>
                    <p className="text-sm font-semibold text-muted">
                      <span style={{ color: active.color }}>{done.length}</span> de {tasks.length} hechas
                    </p>
                  </div>
                  <span className="font-display text-3xl font-semibold tabular-nums" style={{ color: active.color }}>{Math.round(progress * 100)}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-surface" role="progressbar" aria-label="Progreso del área"
                  aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(.3,1.4,.5,1)]"
                    style={{ transform: `scaleX(${progress})`, background: `linear-gradient(90deg, ${active.color}, color-mix(in srgb, ${active.color} 55%, #ffd45c))` }} />
                </div>

                <form onSubmit={addTask} className="flex flex-wrap items-center gap-2">
                  <label htmlFor="new-task" className="sr-only">Nueva tarea</label>
                  <input id="new-task" value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="¿Qué tienes que hacer?"
                    className={`${field} w-full`} />
                  <label htmlFor="due" className="sr-only">Fecha</label>
                  <input id="due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className={`${field} text-sm text-muted`} />
                  <label htmlFor="prio" className="sr-only">Prioridad</label>
                  <select id="prio" value={priority} onChange={(e) => setPriority(Number(e.target.value) as Task['priority'])}
                    className={`${field} text-sm text-muted`}>
                    {PRIORITY_LABEL.map((l, i) => <option key={l} value={i}>{l}</option>)}
                  </select>
                  <button className="ml-auto inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-display text-base font-medium text-paper shadow-soft transition-transform duration-200 hover:-translate-y-0.5">
                    Agregar
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </form>

                {tasks.length === 0 ? (
                  <p className="py-4 text-center text-sm font-semibold text-muted">Sin tareas todavía. Kit espera la primera.</p>
                ) : (
                  <ul className="space-y-2">
                    {ordered.map((t) => (
                      <TaskRow key={t.id} task={t} color={active.color} isNew={newIds.has(t.id)}
                        onToggle={toggle} onRemove={removeTask} />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          {calOpen && (
            <aside id="calendar" aria-label="Calendario" className="row-in rounded-[28px] bg-panel p-5 shadow-soft md:p-7 lg:w-[21rem]">
              <h2 className="mb-3 font-display text-xl font-semibold">Calendario</h2>
              <Calendar areas={areas} refreshKey={refreshKey} />
            </aside>
          )}
        </div>
      </main>
    </div>
  )
}
