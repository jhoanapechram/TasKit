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
import { playAdd, playAllDone, playComplete, playUncheck } from '../lib/sound'
import { celebrate } from '../lib/confetti'

// Paleta de áreas: suave, funciona en día y noche
const AREA_COLORS = ['#e2604f', '#4e9a96', '#6b8cae', '#c9a24d', '#a77ca0', '#7c9a82']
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
  const field = 'h-11 rounded-full border border-line bg-paper px-4 text-[15px] outline-none transition-colors duration-200 placeholder:text-muted focus:border-ink'

  return (
    <div className="mx-auto flex min-h-full max-w-[1240px] flex-col md:flex-row">
      {/* Áreas */}
      <aside className="shrink-0 px-5 pt-6 md:w-60 md:py-10 md:pl-8 md:pr-6" aria-label="Áreas">
        <div className="mb-6 flex items-center gap-2.5 md:mb-10">
          <KitMark className="h-8 w-8" />
          <span className="font-display text-2xl font-semibold tracking-tight">Tas<span className="text-accent">Kit</span></span>
        </div>
        <p className="mb-2 hidden px-3 text-xs font-medium uppercase tracking-[0.12em] text-muted md:block">Áreas</p>
        <nav className="-mx-1 flex gap-1 overflow-x-auto pb-1 md:mx-0 md:flex-col md:overflow-visible">
          {areas.map((a) => {
            const on = a.id === activeId
            return (
              <div key={a.id} className="group relative flex shrink-0 items-center">
                <button
                  onClick={() => { if (!on) { setTasks([]); setActiveId(a.id) } }}
                  aria-current={on ? 'page' : undefined}
                  className={`flex min-h-11 flex-1 items-center gap-3 rounded-full px-4 text-left text-[15px] transition-colors duration-200 md:pr-9 ${
                    on ? 'bg-ink font-medium text-paper' : 'text-muted hover:bg-surface hover:text-ink'
                  }`}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: a.color }} />
                  <span className="truncate">{a.name}</span>
                </button>
                <button onClick={() => removeArea(a)} aria-label={`Borrar área ${a.name}`}
                  className={`absolute right-1.5 hidden h-8 w-8 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 md:flex ${on ? 'text-paper/70 hover:text-paper' : 'text-muted hover:text-ink'}`}>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </div>
            )
          })}
          <form onSubmit={addArea} className="shrink-0 md:mt-1">
            <label htmlFor="new-area" className="sr-only">Nueva área</label>
            <input id="new-area" value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="+ Nueva área"
              className="h-11 w-36 rounded-full bg-transparent px-4 text-[15px] text-ink outline-none placeholder:text-muted focus:bg-surface md:w-full" />
          </form>
        </nav>
        {session && (
          <button onClick={() => supabase.auth.signOut()}
            className="mt-10 hidden min-h-11 px-4 text-xs text-muted transition-colors hover:text-ink md:block">
            Cerrar sesión
          </button>
        )}
      </aside>

      <div aria-hidden className="hidden w-px shrink-0 bg-line md:my-10 md:block" />

      <main className="min-w-0 flex-1 px-5 pb-16 pt-6 md:px-12 md:pt-10">
        {/* Encabezado del boceto */}
        <header className="grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-4 lg:grid-cols-[1fr_auto_auto]">
          <div className="min-w-0 space-y-4">
            {editingName ? (
              <form onSubmit={(e) => { e.preventDefault(); saveName((e.currentTarget.elements.namedItem('n') as HTMLInputElement).value.trim()) }}>
                <label htmlFor="n" className="sr-only">Tu nombre</label>
                <input id="n" name="n" autoFocus defaultValue={name} placeholder="Tu nombre" onBlur={(e) => saveName(e.target.value.trim())}
                  className="h-14 w-48 rounded-full border border-ink bg-transparent px-5 outline-none" />
              </form>
            ) : meta.avatar_url ? (
              <img src={meta.avatar_url} alt={name} referrerPolicy="no-referrer" className="h-14 w-14 rounded-full object-cover ring-2 ring-panel" />
            ) : (
              <button onClick={() => setEditingName(true)} title="Cambiar nombre"
                aria-label={firstName ? `Perfil de ${firstName}, cambiar nombre` : 'Escribe tu nombre'}
                className="flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-ink font-display text-xl font-semibold transition-colors hover:bg-surface">
                {firstName ? firstName.charAt(0).toUpperCase() : '+'}
              </button>
            )}
            <h1 className="font-display text-[2.6rem] font-medium leading-[1.05] tracking-tight md:text-[3.25rem]">
              {firstName ? <><span className="whitespace-nowrap">{greeting()},</span><br />{firstName}</> : `${greeting()}!`}
            </h1>
            <DisclosureButton open={chartOpen} onClick={() => setChartOpen(!chartOpen)} label="open chart" controls="chart" />
          </div>

          {/* Kit */}
          <figure className="col-span-2 row-start-2 flex items-end gap-3 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:flex-col-reverse lg:items-center lg:gap-1">
            <Kit mood={mood} size={128} className="shrink-0" />
            <figcaption key={mood + pendingAll} aria-live="polite"
              className="bubble-in relative mb-16 max-w-[13rem] rounded-2xl rounded-bl-sm bg-panel text-center lg:mb-0 lg:rounded-bl-2xl px-4 py-3 text-sm leading-snug shadow-[0_8px_24px_-12px_rgb(0_0_0/0.18)]">
              {kitLine(mood, pendingAll, totalAll)}
            </figcaption>
          </figure>

          <div className="col-start-2 row-start-1 flex flex-col items-end gap-5 lg:col-start-3">
            <div className="flex items-center gap-1">
              <MuteToggle />
              <ThemeToggle theme={theme} onChange={setTheme} />
            </div>
            <div className="hidden md:block md:pt-[5.2rem]">
              <DisclosureButton open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" side="right" controls="calendar" />
            </div>
          </div>
        </header>
        <div className="md:hidden">
          <DisclosureButton open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" controls="calendar" />
        </div>

        {error && (
          <p role="alert" className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-panel px-4 py-3 text-sm text-red-700 dark:text-red-400">
            {error}
            <button onClick={() => setError(null)} className="text-muted hover:text-ink" aria-label="Cerrar aviso">✕</button>
          </p>
        )}

        <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start">
          <section id="chart" hidden={!chartOpen}
            className="min-w-0 flex-1 rounded-[28px] bg-panel p-5 shadow-[0_20px_50px_-30px_rgb(0_0_0/0.25)] md:p-8">
            {!active ? (
              <div className="py-6 text-center">
                <p className="font-display text-2xl">Empecemos</p>
                <p className="mt-2 text-muted">Crea tu primera área a la izquierda: una materia, un proyecto…</p>
              </div>
            ) : (
              <div className="row-in space-y-6">
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="truncate font-display text-[1.75rem] font-medium tracking-tight">{active.name}</h2>
                    <span className="shrink-0 text-sm tabular-nums text-muted">
                      <span className="font-semibold text-accent">{done.length}</span> / {tasks.length} hechas
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface" role="progressbar" aria-label="Progreso del área"
                    aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(.3,1.4,.5,1)]"
                      style={{ transform: `scaleX(${progress})`, background: active.color }} />
                  </div>
                </div>

                <form onSubmit={addTask} className="flex flex-wrap items-center gap-2">
                  <label htmlFor="new-task" className="sr-only">Nueva tarea</label>
                  <input id="new-task" value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Nueva tarea…"
                    className={`${field} w-full`} />
                  <label htmlFor="due" className="sr-only">Fecha</label>
                  <input id="due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className={`${field} text-sm text-muted`} />
                  <label htmlFor="prio" className="sr-only">Prioridad</label>
                  <select id="prio" value={priority} onChange={(e) => setPriority(Number(e.target.value) as Task['priority'])}
                    className={`${field} text-sm text-muted`}>
                    {PRIORITY_LABEL.map((l, i) => <option key={l} value={i}>{l}</option>)}
                  </select>
                  <button className="ml-auto inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity duration-200 hover:opacity-90">
                    Agregar
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </form>

                {tasks.length === 0 ? (
                  <p className="text-sm text-muted">Sin tareas todavía. Kit espera la primera.</p>
                ) : (
                  <ul className="-mx-2">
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
            <aside id="calendar" aria-label="Calendario"
              className="row-in rounded-[28px] bg-panel p-5 shadow-[0_20px_50px_-30px_rgb(0_0_0/0.25)] md:p-7 lg:w-[22rem]">
              <h2 className="mb-4 font-display text-xl font-medium">Calendario</h2>
              <Calendar areas={areas} refreshKey={refreshKey} />
            </aside>
          )}
        </div>
      </main>
    </div>
  )
}
