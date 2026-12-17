// Vista principal, basada en el boceto: áreas a la izquierda, avatar + saludo,
// "open chart", interruptor día/noche y "open calendar" a la derecha.
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, type Area, type Task } from '../lib/supabase'
import * as db from '../lib/data'
import { useTheme } from '../lib/useTheme'
import { ThemeToggle } from './ThemeToggle'
import { DisclosureButton } from './Disclosure'
import { Calendar } from './Calendar'
import { TaskRow } from './TaskRow'
import { MuteToggle } from './MuteToggle'
import { playAdd, playAllDone, playComplete, playUncheck } from '../lib/sound'
import { celebrate } from '../lib/confetti'

// Paleta suave que funciona en día y noche
const AREA_COLORS = ['#4e9a96', '#c4836a', '#6b8cae', '#c9a24d', '#a77ca0', '#7c9a82']
const PRIORITY_LABEL = ['Baja', 'Media', 'Alta'] as const

function greeting(d = new Date()) {
  const h = d.getHours()
  if (h < 12) return 'Good morning!'
  if (h < 19) return 'Good afternoon!'
  return 'Good evening!'
}

function usePersisted(key: string, initial: boolean) {
  const [v, setV] = useState(() => {
    const s = localStorage.getItem(key)
    return s === null ? initial : s === '1'
  })
  useEffect(() => localStorage.setItem(key, v ? '1' : '0'), [key, v])
  return [v, setV] as const
}

export function Workspace({ session }: { session: Session }) {
  const [areas, setAreas] = useState<Area[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [newArea, setNewArea] = useState('')
  const [newTask, setNewTask] = useState('')
  const [due, setDue] = useState('')
  const [priority, setPriority] = useState<Task['priority']>(1)
  const [error, setError] = useState<string | null>(null)
  const [theme, setTheme] = useTheme()
  const [chartOpen, setChartOpen] = usePersisted('taskit-chart-open', true)
  const [calOpen, setCalOpen] = usePersisted('taskit-cal-open', false)
  const [refreshKey, setRefreshKey] = useState(0)
  const bump = () => setRefreshKey((k) => k + 1)
  // Tareas recién completadas: se quedan en su sitio un momento antes de bajar
  const [settling, setSettling] = useState<Set<string>>(new Set())
  const [newIds, setNewIds] = useState<Set<string>>(new Set())

  const meta = session.user.user_metadata as { avatar_url?: string; full_name?: string; name?: string }
  const displayName = meta.full_name ?? meta.name ?? session.user.email ?? '?'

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

  async function addArea(e: React.FormEvent) {
    e.preventDefault()
    const name = newArea.trim()
    if (!name) return
    try {
      const area = await db.createArea(name, AREA_COLORS[areas.length % AREA_COLORS.length], areas.length)
      setAreas([...areas, area])
      setActiveId(area.id)
      setNewArea('')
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
      bump()
      setNewTask('')
      setDue('')
    } catch (e) { fail(e) }
  }

  async function toggle(t: Task) {
    const done = !t.done
    const next = tasks.map((x) => (x.id === t.id ? { ...x, done } : x))
    setTasks(next) // respuesta instantánea
    if (done) {
      const allDone = next.length > 1 && next.every((x) => x.done)
      if (allDone) {
        playAllDone()
        setTimeout(() => celebrate([active?.color ?? AREA_COLORS[0], ...AREA_COLORS]), 250)
      } else playComplete()
      setSettling((s) => new Set(s).add(t.id))
      setTimeout(() => setSettling((s) => { const n = new Set(s); n.delete(t.id); return n }), 900)
    } else playUncheck()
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

  const field = 'h-11 rounded-xl border border-line bg-transparent px-3 text-[15px] outline-none transition-colors duration-200 placeholder:text-muted focus:border-ink'

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col md:flex-row">
      {/* Áreas: lista a la izquierda, separada por una línea vertical (boceto) */}
      <aside className="shrink-0 px-6 pt-6 md:w-56 md:py-14 md:pl-8 md:pr-6" aria-label="Áreas">
        <nav className="-mx-1 flex gap-1 overflow-x-auto pb-1 md:mx-0 md:flex-col md:overflow-visible">
          {areas.map((a) => {
            const on = a.id === activeId
            return (
              <div key={a.id} className="group relative flex shrink-0 items-center">
                <button
                  onClick={() => { if (!on) { setTasks([]); setActiveId(a.id) } }}
                  aria-current={on ? 'page' : undefined}
                  className={`flex min-h-11 flex-1 items-center gap-3 rounded-xl px-3 text-left text-[15px] transition-colors duration-200 md:pr-9 ${
                    on ? 'bg-surface font-semibold text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full transition-transform duration-200 ${on ? 'scale-125' : ''}`} style={{ background: a.color }} />
                  <span className="truncate">{a.name}</span>
                </button>
                <button onClick={() => removeArea(a)} aria-label={`Borrar área ${a.name}`}
                  className="absolute right-1 hidden h-8 w-8 items-center justify-center rounded-full text-muted opacity-0 transition-opacity hover:text-ink group-hover:opacity-100 focus-visible:opacity-100 md:flex">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </div>
            )
          })}
          <form onSubmit={addArea} className="shrink-0 md:mt-1">
            <label htmlFor="new-area" className="sr-only">Nueva área</label>
            <input id="new-area" value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="+ Nueva área"
              className="h-11 w-36 rounded-xl bg-transparent px-3 text-[15px] text-ink outline-none placeholder:text-muted focus:bg-surface md:w-full" />
          </form>
        </nav>
        <button onClick={() => supabase.auth.signOut()}
          className="mt-10 hidden min-h-11 px-3 text-xs text-muted transition-colors hover:text-ink md:block">
          Cerrar sesión
        </button>
      </aside>

      <div aria-hidden className="hidden w-px shrink-0 bg-line md:my-14 md:block" />

      <main className="min-w-0 flex-1 px-6 pb-16 pt-8 md:px-14 md:pt-14">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-5">
            {meta.avatar_url ? (
              <img src={meta.avatar_url} alt={displayName} referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full object-cover ring-1 ring-line" />
            ) : (
              <div aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-ink text-xl font-semibold">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <h1 className="text-[2.5rem] font-semibold leading-[1.1] tracking-tight md:text-5xl">{greeting()}</h1>
            <DisclosureButton open={chartOpen} onClick={() => setChartOpen(!chartOpen)} label="open chart" controls="chart" />
          </div>
          <div className="flex flex-col items-end gap-5">
            <div className="flex items-center gap-1">
              <MuteToggle />
              <ThemeToggle theme={theme} onChange={setTheme} />
            </div>
            <div className="hidden md:block md:pt-[4.5rem]">
              <DisclosureButton open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" side="right" controls="calendar" />
            </div>
          </div>
        </header>
        <div className="mt-1 md:hidden">
          <DisclosureButton open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" controls="calendar" />
        </div>

        {error && (
          <p role="alert" className="mt-6 flex items-center justify-between gap-4 rounded-xl bg-surface px-4 py-3 text-sm text-red-700 dark:text-red-400">
            {error}
            <button onClick={() => setError(null)} className="text-muted hover:text-ink" aria-label="Cerrar aviso">✕</button>
          </p>
        )}

        <div className="mt-10 flex flex-col gap-12 lg:flex-row">
          <section id="chart" className="min-w-0 max-w-2xl flex-1" hidden={!chartOpen}>
            {!active ? (
              <p className="leading-relaxed text-muted">Crea tu primera área a la izquierda (una materia, un proyecto…) para empezar.</p>
            ) : (
              <div className="row-in space-y-6">
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="truncate text-xl font-semibold">{active.name}</h2>
                    <span className="shrink-0 text-sm tabular-nums text-muted">
                      {done.length}/{tasks.length}
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Progreso del área"
                    aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(.3,1.4,.5,1)]"
                      style={{ transform: `scaleX(${progress})`, background: active.color }} />
                  </div>
                  {tasks.length > 1 && done.length === tasks.length && (
                    <p className="row-in text-sm text-muted" role="status">Área al día. Buen trabajo.</p>
                  )}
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
                  <button className="ml-auto h-11 rounded-xl bg-ink px-5 text-sm font-medium text-paper transition-opacity duration-200 hover:opacity-90">
                    Agregar
                  </button>
                </form>

                {tasks.length === 0 ? (
                  <p className="text-sm text-muted">Sin tareas todavía.</p>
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
            <aside id="calendar" aria-label="Calendario" className="row-in lg:ml-auto">
              <Calendar areas={areas} refreshKey={refreshKey} />
            </aside>
          )}
        </div>

        <button onClick={() => supabase.auth.signOut()} className="mt-16 min-h-11 text-xs text-muted hover:text-ink md:hidden">
          Cerrar sesión
        </button>
      </main>
    </div>
  )
}
