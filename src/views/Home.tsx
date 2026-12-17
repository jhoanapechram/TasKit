// Inicio: fecha enorme, bitácora del día y fichas de la semana. Estilo de archivo.
import { useState } from 'react'
import { useStore } from '../lib/storeContext'
import { addDays, parse, relative, todayIso } from '../lib/dates'
import { href } from '../lib/router'
import { Kit } from '../components/Kit'
import { Check } from '../components/ui'
import { Sello } from '../components/ItemRow'
import { folderPaper } from '../lib/folder'
import type { Item } from '../lib/types'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

function kitLine(mood: string, pending: number, today: number, total: number) {
  if (!total) return 'Soy Kit. Escribe tu primera actividad abajo.'
  if (mood === 'celebrate') return 'Bien hecho. Una menos.'
  if (mood === 'sad') return 'Hace rato que no avanzas. Empieza por una pequeña.'
  if (!pending) return 'Todo al día. Descansa un poco.'
  if (today) return today === 1 ? 'Hoy te queda 1 cosa.' : `Hoy te quedan ${today} cosas.`
  return 'Nada para hoy. Adelanta algo de la semana.'
}

const pad = (n: number) => String(n).padStart(2, '0')

export function Home() {
  const { items, areas, mood, loading, saveItem } = useStore()
  const [name, setName] = useState(() => localStorage.getItem('taskit-name') ?? '')
  const [editing, setEditing] = useState(false)
  const [quick, setQuick] = useState('')
  const first = name.trim().split(/\s+/)[0]
  const today = todayIso()
  const d = parse(today)

  const pending = items.filter((i) => !i.done)
  const overdue = pending.filter((i) => i.due_date && i.due_date < today)
  const todays = items.filter((i) => i.due_date === today)
    .sort((a, b) => Number(a.done) - Number(b.done) || (a.due_time ?? '99').localeCompare(b.due_time ?? '99'))
  const todayPending = todays.filter((i) => !i.done).length
  const week = pending.filter((i) => i.due_date && i.due_date > today && i.due_date <= addDays(today, 7))
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!) || (a.due_time ?? '').localeCompare(b.due_time ?? ''))
  const days = [...new Set(week.map((i) => i.due_date!))]
  const allDone = todays.length > 0 && overdue.length === 0 && todayPending === 0

  const saveName = (v: string) => { setName(v); localStorage.setItem('taskit-name', v); setEditing(false) }

  return (
    <div className="view-in pt-4 md:pt-6">
      {/* Portada del día */}
      <section className="relative">
        <p className="code text-muted">TASKIT_DAILY // {pad(d.getDate())}.{pad(d.getMonth() + 1)}.{String(d.getFullYear()).slice(2)}</p>
        <h2 className="mt-3 font-display font-extrabold uppercase leading-[.82] tracking-[-.035em] text-title">
          <span className="block text-[clamp(64px,19vw,156px)]">{d.toLocaleDateString('es-MX', { weekday: 'long' })}</span>
          <span className="block text-[clamp(64px,19vw,156px)] text-[color-mix(in_srgb,var(--title)_38%,transparent)]">
            {pad(d.getDate())} {d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')}
          </span>
        </h2>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-xl">
            {editing ? (
              <form onSubmit={(e) => { e.preventDefault(); saveName((e.currentTarget.elements.namedItem('nm') as HTMLInputElement).value.trim()) }}>
                <label htmlFor="nm" className="mb-2 block font-semibold">¿Cómo te llamas?</label>
                <input id="nm" name="nm" autoFocus defaultValue={name} placeholder="Tu nombre" onBlur={(e) => saveName(e.target.value.trim())} className="field max-w-xs" />
              </form>
            ) : (
              <p className="text-[22px] font-semibold leading-snug md:text-[26px]">
                {greeting()},{' '}
                <button onClick={() => setEditing(true)} className="underline decoration-[var(--line-strong)] decoration-2 underline-offset-4 hover:decoration-[var(--accent)]" title="Cambiar nombre">
                  {first || 'escribe tu nombre'}
                </button>.
              </p>
            )}
            <p className="mt-2 text-muted">
              {loading ? 'Cargando tus actividades…' : <>Hoy tienes <b className="text-ink">{todayPending}</b> pendiente{todayPending === 1 ? '' : 's'}{overdue.length > 0 && <>, <b className="text-accent-ink">{overdue.length} vencida{overdue.length > 1 ? 's' : ''}</b></>} y {week.length} más esta semana.</>}
            </p>
          </div>
          <figure className="flex items-center gap-3">
            <figcaption key={mood} aria-live="polite" className="view-in code max-w-[13rem] text-right normal-case leading-relaxed text-muted">{kitLine(mood, pending.length, todayPending, items.length)}</figcaption>
            <Kit mood={mood} size={84} />
          </figure>
        </div>
      </section>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {/* Bitácora de hoy */}
        <section aria-labelledby="log-title" className="sheet has-tab log-sheet">
          <span className="sheet-tab code" aria-hidden>LOG // HOY</span>
          <span aria-hidden className="tape -top-3 right-10 z-10 rotate-[4deg]" />
          <div className="flex items-baseline justify-between px-5 pt-5 md:px-7">
            <h3 id="log-title" className="font-display text-[28px] font-extrabold uppercase leading-none">Bitácora</h3>
            <span className="code text-muted">{todays.filter((i) => i.done).length}/{todays.length} hechas</span>
          </div>
          {allDone && <div className="pointer-events-none absolute right-6 top-14 z-10"><Sello big fresh>Día cumplido</Sello></div>}
          <ol className="mt-4">
            {overdue.map((i) => <LogRow key={i.id} item={i} when="VENCIDA" />)}
            {todays.map((i) => <LogRow key={i.id} item={i} when={i.due_time ?? 'HOY'} />)}
            {!loading && overdue.length + todays.length === 0 && (
              <li className="log-line px-5 py-8 text-center md:px-7">
                <p className="font-display text-xl font-extrabold uppercase">Página en blanco</p>
                <p className="mt-1 text-[15px] text-muted">No tienes nada para hoy. Escribe algo abajo.</p>
              </li>
            )}
          </ol>
          <form className="flex items-center gap-3 px-5 py-4 md:px-7" onSubmit={async (e) => {
            e.preventDefault(); const t = quick.trim(); if (!t) return
            await saveItem({ title: t, kind: 'task', area_id: areas[0]?.id ?? null, due_date: today, due_time: null, priority: 1, notes: null }); setQuick('')
          }}>
            <label htmlFor="quick" className="code shrink-0 text-muted">+ NUEVA</label>
            <input id="quick" value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Escribe y presiona Enter"
              className="min-h-11 w-full border-b-2 border-dashed border-line-strong bg-transparent text-[17px] outline-none placeholder:text-muted/70 focus:border-solid focus:border-ink" />
          </form>
        </section>

        {/* Esta semana: fichas apiladas */}
        <section aria-labelledby="week-title">
          <div className="flex items-baseline justify-between">
            <h3 id="week-title" className="font-display text-[28px] font-extrabold uppercase leading-none">Esta semana</h3>
            <a href={href({ name: 'calendar' })} className="code text-muted underline-offset-4 hover:text-ink hover:underline">VER CALENDARIO //</a>
          </div>
          {days.length === 0 ? (
            <p className="mt-6 text-muted">Semana libre. Nada en los próximos 7 días.</p>
          ) : (
            <ol className="mt-8 space-y-[-6px]">
              {days.map((day, n) => {
                const list = week.filter((i) => i.due_date === day)
                const dd = parse(day)
                return (
                  <li key={day} className="sheet has-tab relative" style={{ transform: `rotate(${n % 2 ? 0.6 : -0.5}deg)`, zIndex: n + 1 }}>
                    {n === 0 && <span aria-hidden className="tape -top-2 right-8 z-10 rotate-[-6deg]" />}
                    <span className="sheet-tab code" aria-hidden style={{ left: `${18 + (n % 3) * 70}px` }}>{dd.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '').toUpperCase()} {pad(dd.getDate())}</span>
                    <div className="flex items-start gap-4 px-5 py-4">
                      <span className="font-display text-[40px] font-extrabold leading-none tabular-nums">{pad(dd.getDate())}</span>
                      <ul className="min-w-0 flex-1 space-y-1.5 pt-1">
                        {list.map((i) => <WeekItem key={i.id} item={i} />)}
                        <li className="code text-muted">{relative(day).toUpperCase()}</li>
                      </ul>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      </div>

      {/* Tus carpetas */}
      <section className="mt-14" aria-labelledby="folders-title">
        <div className="flex items-baseline justify-between">
          <h3 id="folders-title" className="font-display text-[28px] font-extrabold uppercase leading-none">Tus carpetas</h3>
          <a href={href({ name: 'areas' })} className="code text-muted underline-offset-4 hover:text-ink hover:underline">ABRIR ARCHIVERO //</a>
        </div>
        <div className="-mx-4 mt-6 flex gap-3 overflow-x-auto px-4 pb-4 pt-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          {areas.map((a, i) => {
            const all = items.filter((x) => x.area_id === a.id)
            const done = all.filter((x) => x.done).length
            const pct = all.length ? Math.round((done / all.length) * 100) : 0
            return (
              <a key={a.id} href={href({ name: 'area', id: a.id })} className="mini-folder group relative block w-[150px] shrink-0">
                <span className="folder-shape block h-[120px] p-4 pt-9 text-[#1d1c1a] transition-transform duration-300 group-hover:-translate-y-1.5" style={{ background: folderPaper(a.color, 60) }}>
                  <span className="code absolute left-3 top-[6px] text-[10px] opacity-70">ÁREA_{pad(i + 1)}</span>
                  <span className="line-clamp-2 font-display text-[17px] font-extrabold uppercase leading-[1.05]">{a.name}</span>
                  <span className="code absolute bottom-3 left-4 text-[10px]">{pct}% // {all.length - done} PEND.</span>
                </span>
              </a>
            )
          })}
          {areas.length === 0 && <a href={href({ name: 'areas' })} className="btn btn--outline">Crear tu primera carpeta</a>}
        </div>
      </section>
    </div>
  )
}

/** Renglón de bitácora: hora a la izquierda, actividad y carpeta */
function LogRow({ item, when }: { item: Item; when: string }) {
  const { areas, toggleItem, openEditor } = useStore()
  const [fresh, setFresh] = useState(false)
  const area = areas.find((a) => a.id === item.area_id)
  return (
    <li className="log-line group flex min-h-[60px] items-center gap-3 px-3 md:px-5">
      <span className={`code w-12 shrink-0 md:w-16 ${when === 'VENCIDA' ? 'font-bold text-accent-ink' : 'text-muted'}`}>{when}</span>
      <Check item={item} onToggle={() => { setFresh(!item.done); toggleItem(item) }} color={area?.color} />
      <button onClick={() => openEditor({ item })} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left" aria-label={`Abrir “${item.title}”`}>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px]"><span className={`strike ${item.done ? 'is-done text-muted' : ''}`}>{item.title}</span></span>
          {area && <span className="code mt-0.5 block truncate text-[10px] text-muted">{area.name}</span>}
        </span>
        {item.done ? <Sello fresh={fresh} /> : area && <span aria-hidden className="h-5 w-1.5 shrink-0 rounded-full" style={{ background: area.color }} />}
      </button>
    </li>
  )
}

function WeekItem({ item }: { item: Item }) {
  const { areas, openEditor } = useStore()
  const area = areas.find((a) => a.id === item.area_id)
  return (
    <li>
      <button onClick={() => openEditor({ item })} className="flex w-full min-w-0 items-center gap-2 text-left hover:underline">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-sm" style={{ background: area?.color ?? 'var(--ink)' }} />
        <span className="truncate font-semibold">{item.title}</span>
        {item.due_time && <span className="code shrink-0 text-muted">{item.due_time}</span>}
      </button>
    </li>
  )
}
