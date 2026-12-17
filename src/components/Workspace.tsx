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

const AREA_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#0ea5e9', '#8b5cf6']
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
        setTimeout(() => celebrate([active?.color ?? '#6366f1', '#f59e0b', '#ec4899', '#10b981', '#0ea5e9']), 250)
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
  const pending = tasks.filter((t) => !t.done)
  const done = tasks.filter((t) => t.done)
  const ordered = [...tasks.filter((t) => !t.done || settling.has(t.id)), ...tasks.filter((t) => t.done && !settling.has(t.id))]
  const progress = tasks.length ? done.length / tasks.length : 0

  return (
    <div className="min-h-full flex flex-col md:flex-row transition-colors duration-300">
      {/* Áreas: lista minimalista a la izquierda, separada por una línea vertical */}
      <aside className="md:w-56 shrink-0 px-6 pt-8 pb-4 md:py-16">
        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          {areas.map((a) => (
            <div key={a.id} className="group flex items-center shrink-0">
              <button
                onClick={() => { if (a.id !== activeId) { setTasks([]); setActiveId(a.id) } }}
                className={`flex-1 flex items-center gap-2 py-1.5 text-left border-b-2 transition-colors ${
                  a.id === activeId ? 'font-medium' : 'border-transparent text-neutral-500 hover:text-current'
                }`}
                style={a.id === activeId ? { borderColor: a.color } : undefined}
              >
                {a.name}
              </button>
              <button onClick={() => removeArea(a)}
                className="opacity-0 group-hover:opacity-100 px-2 text-neutral-400 hover:text-red-500"
                aria-label={`Borrar ${a.name}`}>×</button>
            </div>
          ))}
          <form onSubmit={addArea} className="shrink-0 mt-2">
            <input value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="+ nueva área"
              className="w-full bg-transparent py-1.5 text-sm text-neutral-500 placeholder:text-neutral-400 outline-none" />
          </form>
        </nav>
        <button onClick={() => supabase.auth.signOut()} className="hidden md:block mt-10 text-xs text-neutral-400 hover:underline">
          Cerrar sesión
        </button>
      </aside>

      <div className="hidden md:block w-px my-12 bg-neutral-300 dark:bg-neutral-700" />

      <main className="flex-1 px-6 md:px-12 py-8 md:py-12">
        <header className="flex items-start justify-between gap-6">
          <div className="space-y-4">
            {meta.avatar_url ? (
              <img src={meta.avatar_url} alt="" className="h-16 w-16 rounded-full border-2 border-current object-cover" />
            ) : (
              <div className="h-16 w-16 rounded-full border-2 border-current flex items-center justify-center text-2xl font-semibold">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">{greeting()}</h1>
            <DisclosureButton open={chartOpen} onClick={() => setChartOpen(!chartOpen)} label="open chart" />
          </div>
          <div className="flex flex-col items-end gap-6">
            <div className="flex items-center gap-2">
              <MuteToggle />
              <ThemeToggle theme={theme} onChange={setTheme} />
            </div>
            <DisclosureButton open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" side="right" />
          </div>
        </header>

        {error && <p className="mt-6 text-sm text-red-600 cursor-pointer" onClick={() => setError(null)}>{error}</p>}

        <div className="mt-8 flex flex-col-reverse lg:flex-row gap-10">
          <section className="flex-1 max-w-2xl">
            {chartOpen && (
              !active ? (
                <p className="text-neutral-500">Crea tu primera área a la izquierda (una materia, un proyecto…) para empezar.</p>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-baseline gap-3">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: active.color }} />
                    <h2 className="text-xl font-medium">{active.name}</h2>
                    <span className="text-sm text-neutral-500">
                      {pending.length} pendiente{pending.length === 1 ? '' : 's'} · {done.length} hecha{done.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {tasks.length > 0 && (
                    <div className="h-1.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden" role="progressbar"
                      aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(.3,1.4,.5,1)]"
                        style={{ width: `${progress * 100}%`, background: active.color }} />
                    </div>
                  )}
                  {tasks.length > 1 && done.length === tasks.length && (
                    <p className="row-in text-sm text-neutral-500">¡Área al día! 🎉</p>
                  )}

                  <form onSubmit={addTask} className="flex flex-wrap gap-2">
                    <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Nueva tarea…"
                      className="flex-1 min-w-48 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 outline-none focus:border-neutral-500" />
                    <input type="date" value={due} onChange={(e) => setDue(e.target.value)}
                      className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-2 py-2 text-sm" />
                    <select value={priority} onChange={(e) => setPriority(Number(e.target.value) as Task['priority'])}
                      className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-2 py-2 text-sm">
                      {PRIORITY_LABEL.map((l, i) => <option key={l} value={i}>{l}</option>)}
                    </select>
                    <button className="rounded-lg bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-4 py-2 text-sm font-medium">
                      Agregar
                    </button>
                  </form>

                  <ul className="space-y-1">
                    {ordered.map((t) => (
                      <TaskRow key={t.id} task={t} color={active.color} isNew={newIds.has(t.id)}
                        onToggle={toggle} onRemove={removeTask} />
                    ))}
                  </ul>
                </div>
              )
            )}
          </section>

          {calOpen && (
            <aside className="lg:ml-auto">
              <Calendar areas={areas} refreshKey={refreshKey} />
            </aside>
          )}
        </div>
      </main>
    </div>
  )
}
