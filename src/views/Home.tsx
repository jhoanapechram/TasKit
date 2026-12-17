// Inicio. Estructura del boceto: avatar, saludo, "open chart" a la izquierda;
// píldora día/noche arriba a la derecha (barra superior) y "open calendar".
import { useEffect, useState } from 'react'
import { useStore } from '../lib/storeContext'
import { addDays, daysUntil, iso, longDate, relative, todayIso } from '../lib/dates'
import { href } from '../lib/router'
import { Kit } from '../components/Kit'
import { ItemRow } from '../components/ItemRow'
import { MonthGrid, DayAgenda } from '../components/CalendarParts'
import { Icon } from '../components/Icon'
import { Card, Empty } from '../components/ui'
import { btn } from '../lib/styles'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 19 ? 'Good afternoon' : 'Good evening'
}

function usePersisted(key: string, initial: boolean) {
  const [v, setV] = useState(() => { const s = localStorage.getItem(key); return s === null ? initial : s === '1' })
  useEffect(() => localStorage.setItem(key, v ? '1' : '0'), [key, v])
  return [v, setV] as const
}

function kitLine(mood: string, pending: number, today: number, total: number) {
  if (!total) return 'Soy Kit. Empecemos con una actividad.'
  if (mood === 'celebrate') return 'Bien hecho. Una menos.'
  if (mood === 'sad') return 'Hace rato que no avanzamos. ¿Una pequeña?'
  if (!pending) return 'Todo al día. Descansa un poco.'
  if (today) return today === 1 ? 'Hoy queda 1 cosa.' : `Hoy quedan ${today} cosas.`
  return `${pending} pendientes, ninguna para hoy.`
}

export function Home() {
  const { items, areas, mood, openEditor, loading } = useStore()
  const [chartOpen, setChartOpen] = usePersisted('taskit-chart-open', true)
  const [calOpen, setCalOpen] = usePersisted('taskit-cal-open', false)
  const [selected, setSelected] = useState(todayIso)
  const [month, setMonth] = useState(todayIso)
  const [name, setName] = useState(() => localStorage.getItem('taskit-name') ?? '')
  const [editing, setEditing] = useState(false)
  const first = name.trim().split(/\s+/)[0]
  const today = todayIso()

  const pending = items.filter((i) => !i.done)
  const overdue = pending.filter((i) => i.due_date && i.due_date < today)
  const todays = items.filter((i) => i.due_date === today)
  const todayPending = todays.filter((i) => !i.done).length
  const week = pending.filter((i) => i.due_date && i.due_date > today && i.due_date <= addDays(today, 7))
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!) || (a.due_time ?? '').localeCompare(b.due_time ?? ''))
  const weekStart = addDays(today, -6)
  const doneWeek = items.filter((i) => i.done && i.done_at && iso(new Date(i.done_at)) >= weekStart).length
  const nextDeadline = pending.filter((i) => i.kind === 'deadline' && i.due_date && i.due_date >= today).sort((a, b) => a.due_date!.localeCompare(b.due_date!))[0]

  const saveName = (v: string) => { setName(v); localStorage.setItem('taskit-name', v); setEditing(false) }
  const shiftMonth = (n: number) => { const d = new Date(month + 'T00:00'); d.setDate(1); d.setMonth(d.getMonth() + n); setMonth(iso(d)) }

  return (
    <div className="view-in pt-4 md:pt-8">
      {/* Encabezado del boceto */}
      <section className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <div className="flex items-center gap-4">
            {editing ? (
              <form onSubmit={(e) => { e.preventDefault(); saveName((e.currentTarget.elements.namedItem('nm') as HTMLInputElement).value.trim()) }}>
                <label htmlFor="nm" className="sr-only">Tu nombre</label>
                <input id="nm" name="nm" autoFocus defaultValue={name} placeholder="Tu nombre" onBlur={(e) => saveName(e.target.value.trim())}
                  className="h-14 w-44 rounded-full border border-ink bg-panel px-5 outline-none" />
              </form>
            ) : (
              <button onClick={() => setEditing(true)} aria-label={first ? `${first}, cambiar nombre` : 'Escribe tu nombre'} title="Cambiar nombre"
                className="flex h-14 w-14 items-center justify-center rounded-full border border-ink font-display text-xl transition-colors hover:bg-surface">
                {first ? first[0].toUpperCase() : <Icon name="plus" className="h-4 w-4" />}
              </button>
            )}
            <p className="eyebrow first-letter:uppercase">{longDate(today)}</p>
          </div>
          <h2 className="mt-5 font-display text-[2.6rem] font-medium leading-[1.1] tracking-[-.01em] md:text-[3.6rem]">
            {greeting()}{first ? <>, <span className="text-accent-ink">{first}</span></> : ''}.
          </h2>
          <p className="mt-3 max-w-md text-muted">
            {loading ? 'Cargando…' : overdue.length
              ? <>Tienes <b className="font-medium text-ink">{todayPending} para hoy</b> y <b className="font-medium text-accent-ink">{overdue.length} vencida{overdue.length > 1 ? 's' : ''}</b>.</>
              : <>Tienes <b className="font-medium text-ink">{todayPending} para hoy</b> y {week.length} en los próximos 7 días.</>}
          </p>
        </div>

        {/* Kit */}
        <figure className="flex items-end gap-3 md:flex-col md:items-center md:gap-1">
          <Kit mood={mood} size={112} />
          <figcaption key={mood} aria-live="polite" className="view-in mb-6 max-w-[14rem] rounded-2xl border border-line bg-panel px-4 py-2.5 text-sm md:order-first md:mb-0">
            {kitLine(mood, pending.length, todayPending, items.length)}
          </figcaption>
        </figure>
      </section>

      {/* open chart ◁▷ open calendar */}
      <div className="mt-8 flex items-center justify-between border-t border-line pt-4">
        <Disclosure open={chartOpen} onClick={() => setChartOpen(!chartOpen)} label="open chart" controls="chart" />
        <Disclosure open={calOpen} onClick={() => setCalOpen(!calOpen)} label="open calendar" controls="mini-cal" side="right" />
      </div>

      <div id="chart" className={`expand ${chartOpen ? 'is-open' : ''}`} inert={!chartOpen}>
        <div>
          <div className="grid grid-cols-3 gap-3 pt-4 md:gap-4 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,2fr)]">
            <Stat label="Pendientes" value={pending.length} hint={`${todayPending} para hoy`} />
            <Stat label="Hechas esta semana" value={doneWeek} hint="últimos 7 días" />
            <Stat label="Próxima entrega" value={nextDeadline ? relative(nextDeadline.due_date!) : '—'} hint={nextDeadline?.title ?? 'Sin entregas'} small />
            <Card className="col-span-3 p-5 lg:col-span-1">
              <p className="eyebrow mb-3">Avance por área</p>
              {areas.length === 0 ? <p className="text-sm text-muted">Aún no hay áreas.</p> : (
                <ul className="space-y-2.5">
                  {areas.map((a) => {
                    const all = items.filter((i) => i.area_id === a.id)
                    const d = all.filter((i) => i.done).length
                    const pct = all.length ? Math.round((d / all.length) * 100) : 0
                    return (
                      <li key={a.id}>
                        <a href={href({ name: 'area', id: a.id })} className="group grid grid-cols-[7rem_1fr_2.5rem] items-center gap-3 text-sm"
                          title={`${a.name}: ${d} de ${all.length} hechas (${pct}%)`}>
                          <span className="truncate text-muted group-hover:text-ink">{a.name}</span>
                          <span className="h-1.5 overflow-hidden rounded-full bg-surface">
                            <span className="block h-full origin-left rounded-full transition-transform duration-700 ease-out-soft" style={{ background: a.color, transform: `scaleX(${pct / 100})` }} />
                          </span>
                          <span className="text-right text-xs tabular-nums text-muted">{pct}%</span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
          </div>
        </div>
      </div>

      <div id="mini-cal" className={`expand ${calOpen ? 'is-open' : ''}`} inert={!calOpen}>
        <div>
          <Card className="mt-4 grid gap-6 p-5 md:grid-cols-[minmax(0,22rem)_1fr] md:p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="font-display text-lg font-medium first-letter:uppercase">{new Date(month + 'T00:00').toLocaleDateString('es', { month: 'long', year: 'numeric' })}</p>
                <div className="flex">
                  <button onClick={() => shiftMonth(-1)} className={btn.icon} aria-label="Mes anterior"><Icon name="left" /></button>
                  <button onClick={() => shiftMonth(1)} className={btn.icon} aria-label="Mes siguiente"><Icon name="right" /></button>
                </div>
              </div>
              <MonthGrid compact month={month} selected={selected} onSelect={setSelected} items={items} />
              <a href={href({ name: 'calendar' })} className="mt-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">Abrir calendario completo <Icon name="right" className="h-4 w-4" /></a>
            </div>
            <div className="md:border-l md:border-line md:pl-6"><DayAgenda date={selected} items={items} /></div>
          </Card>
        </div>
      </div>

      {/* Hoy y próximos días */}
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Card className="p-2 sm:p-3">
          <div className="flex items-center justify-between px-3 pb-1 pt-2">
            <h3 className="font-display text-lg font-medium">Hoy</h3>
            <button onClick={() => openEditor({ defaults: { due_date: today } })} className={btn.ghost}><Icon name="plus" className="h-4 w-4" />Agregar</button>
          </div>
          {loading ? <Skeleton /> : overdue.length + todays.length === 0 ? (
            <Empty kit={<Kit mood="calm" size={64} />} title="Nada para hoy" body="Un día despejado. Puedes adelantar algo de la semana."
              action={<button onClick={() => openEditor({ defaults: { due_date: today } })} className={btn.outline}>Agregar para hoy</button>} />
          ) : (
            <ul className="stagger">
              {overdue.map((i) => <ItemRow key={i.id} item={i} />)}
              {todays.sort((a, b) => Number(a.done) - Number(b.done) || (a.due_time ?? '99').localeCompare(b.due_time ?? '99')).map((i) => <ItemRow key={i.id} item={i} showDate={false} />)}
            </ul>
          )}
        </Card>

        <Card className="p-2 sm:p-3">
          <div className="flex items-center justify-between px-3 pb-1 pt-2">
            <h3 className="font-display text-lg font-medium">Próximos 7 días</h3>
            <a href={href({ name: 'calendar' })} className={btn.ghost}>Agenda <Icon name="right" className="h-4 w-4" /></a>
          </div>
          {loading ? <Skeleton /> : week.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted">Semana tranquila por delante.</p>
          ) : (
            <ol className="stagger space-y-1 px-1">
              {groupByDate(week).map(([d, list]) => (
                <li key={d}>
                  <p className="eyebrow px-3 pt-3 text-[10px]">{relative(d)} · {daysUntil(d)} d</p>
                  <ul>{list.map((i) => <ItemRow key={i.id} item={i} showDate={false} compact />)}</ul>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  )
}

function Disclosure({ open, onClick, label, controls, side = 'left' }: { open: boolean; onClick: () => void; label: string; controls: string; side?: 'left' | 'right' }) {
  const rot = side === 'left' ? (open ? 'rotate-90' : '') : (open ? 'rotate-90' : 'rotate-180')
  const tri = <svg viewBox="0 0 10 10" aria-hidden className={`h-2.5 w-2.5 transition-transform duration-300 ease-out-soft ${rot}`}><path d="M2 1 L9 5 L2 9 Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>
  return (
    <button onClick={onClick} aria-expanded={open} aria-controls={controls}
      className="inline-flex h-10 items-center gap-2.5 rounded-[10px] px-2 text-sm text-muted transition-colors hover:text-ink">
      {side === 'left' && tri}<span className="tracking-wide">{label}</span>{side === 'right' && tri}
    </button>
  )
}

function Stat({ label, value, hint, small }: { label: string; value: number | string; hint: string; small?: boolean }) {
  return (
    <Card className="flex min-w-0 flex-col justify-between p-4 md:p-5">
      <p className="eyebrow text-[10px] md:text-[11px]">{label}</p>
      <div className="mt-3 md:mt-6">
        <p className={`truncate font-display font-medium tabular-nums leading-none first-letter:uppercase ${small ? 'text-xl md:text-2xl' : 'text-3xl md:text-4xl'}`}>{value}</p>
        <p className="mt-2 truncate text-xs text-muted">{hint}</p>
      </div>
    </Card>
  )
}

function Skeleton() {
  return <div className="space-y-3 p-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-9" />)}</div>
}

function groupByDate<T extends { due_date: string | null }>(list: T[]) {
  const m = new Map<string, T[]>()
  for (const i of list) m.set(i.due_date!, [...(m.get(i.due_date!) ?? []), i])
  return [...m.entries()]
}
