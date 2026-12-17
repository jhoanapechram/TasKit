// Inicio. Estructura del boceto: avatar, saludo, "open chart" a la izquierda;
// píldora día/noche arriba a la derecha (barra superior) y "open calendar".
import { useEffect, useState } from 'react'
import { useStore } from '../lib/storeContext'
import { addDays, iso, parse, relative, todayIso } from '../lib/dates'
import { href } from '../lib/router'
import { Kit } from '../components/Kit'
import { ItemRow, Sello } from '../components/ItemRow'
import { MonthGrid, DayAgenda } from '../components/CalendarParts'
import { Icon } from '../components/Icon'
import { Card, Empty, Barcode } from '../components/ui'
import { BinderClip } from '../components/Folder'
import { btn } from '../lib/styles'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

function usePersisted(key: string, initial: boolean) {
  const [v, setV] = useState(() => { const s = localStorage.getItem(key); return s === null ? initial : s === '1' })
  useEffect(() => localStorage.setItem(key, v ? '1' : '0'), [key, v])
  return [v, setV] as const
}

function kitLine(mood: string, pending: number, today: number, total: number) {
  if (!total) return 'Soy Kit. Agrega tu primera actividad y te acompaño.'
  if (mood === 'celebrate') return 'Bien hecho. Una menos.'
  if (mood === 'sad') return 'Hace rato que no avanzas. Empieza por una pequeña.'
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
          <div className="flex items-center gap-4 md:gap-5">
            {editing ? (
              <form onSubmit={(e) => { e.preventDefault(); saveName((e.currentTarget.elements.namedItem('nm') as HTMLInputElement).value.trim()) }}>
                <label htmlFor="nm" className="sr-only">Tu nombre</label>
                <input id="nm" name="nm" autoFocus defaultValue={name} placeholder="Tu nombre" onBlur={(e) => saveName(e.target.value.trim())}
                  className="field h-14 w-48 !rounded-full" />
              </form>
            ) : (
              <button onClick={() => setEditing(true)} aria-label={first ? `${first}, cambiar nombre` : 'Escribe tu nombre'} title="Cambiar nombre"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[var(--indigo)] font-display text-xl font-extrabold text-title transition-colors hover:bg-surface dark:border-lila">
                {first ? first[0].toUpperCase() : <Icon name="plus" className="h-4 w-4" />}
              </button>
            )}
            <h2 className="font-display text-[2.4rem] font-extrabold leading-[.92] md:text-[3.6rem]">
              {greeting()}{first ? `, ${first}` : ''}.
            </h2>
          </div>
          <div className="mt-4 flex items-center gap-3 text-muted" aria-hidden>
            <span className="code">TASKIT_DAILY // {today.slice(8)}.{today.slice(5, 7)}.{today.slice(2, 4)}</span>
            <Barcode seed={today} className="h-5 w-20 text-ink/70" />
          </div>
          <p className="mt-3 max-w-md text-muted">
            {loading ? 'Cargando tus actividades…' : overdue.length
              ? <>Tienes <b className="font-semibold text-ink">{todayPending} para hoy</b> y <b className="font-semibold text-accent-ink">{overdue.length} vencida{overdue.length > 1 ? 's' : ''}</b>.</>
              : <>Tienes <b className="font-semibold text-ink">{todayPending} para hoy</b> y {week.length} en los próximos 7 días.</>}
          </p>
        </div>

        {/* Kit */}
        <figure className="flex items-end gap-3 md:flex-col md:items-center md:gap-1">
          <Kit mood={mood} size={112} />
          <figcaption key={mood} aria-live="polite" className="view-in mb-6 max-w-[15rem] rounded-[6px] bg-panel px-4 py-3 text-[15px] shadow-1 md:order-first md:mb-0">
            {kitLine(mood, pending.length, todayPending, items.length)}
          </figcaption>
        </figure>
      </section>

      {/* Ver resumen ◁▷ Ver calendario (boceto: open chart / open calendar) */}
      <div className="perf mt-10" aria-hidden />
      <div className="mt-3 flex items-center justify-between">
        <Disclosure open={chartOpen} onClick={() => setChartOpen(!chartOpen)} label={chartOpen ? 'Ocultar resumen' : 'Ver resumen'} controls="chart" />
        <Disclosure open={calOpen} onClick={() => setCalOpen(!calOpen)} label={calOpen ? 'Ocultar calendario' : 'Ver calendario'} controls="mini-cal" side="right" />
      </div>

      <div id="chart" className={`expand ${chartOpen ? 'is-open' : ''}`} inert={!chartOpen}>
        <div>
          <div className="grid grid-cols-3 items-start gap-3 pb-4 pt-4 md:gap-4 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,2fr)]">
            <Stat code="FILE_01 //" label="Pendientes" value={pending.length} hint={`${todayPending} para hoy`} />
            <Stat code="FILE_02 //" label="Hechas en 7 días" value={doneWeek} hint="Sigue así" />
            <Stat code="FILE_03 //" label="Próxima entrega" value={nextDeadline ? relative(nextDeadline.due_date!) : 'Ninguna'} hint={nextDeadline?.title ?? 'No tienes entregas'} small />
            <Card tab="ÁREAS // AVANCE" className="col-span-3 p-5 lg:col-span-1">
              <h3 className="mb-4 text-[17px] font-semibold">Avance por área</h3>
              {areas.length === 0 ? <p className="text-[15px] text-muted">Aún no tienes áreas. Crea una en Áreas.</p> : (
                <ul className="space-y-2.5">
                  {areas.map((a) => {
                    const all = items.filter((i) => i.area_id === a.id)
                    const d = all.filter((i) => i.done).length
                    const pct = all.length ? Math.round((d / all.length) * 100) : 0
                    return (
                      <li key={a.id}>
                        <a href={href({ name: 'area', id: a.id })} className="group grid min-h-8 grid-cols-[7rem_1fr_2.75rem] items-center gap-3 text-[15px]"
                          title={`${a.name}: ${d} de ${all.length} hechas (${pct}%)`}>
                          <span className="truncate text-muted group-hover:text-ink">{a.name}</span>
                          <span className="h-1.5 overflow-hidden rounded-full bg-[rgba(28,28,26,.12)] dark:bg-white/15">
                            <span className="block h-full origin-left rounded-full transition-transform duration-700 ease-out-soft" style={{ background: a.color, transform: `scaleX(${pct / 100})` }} />
                          </span>
                          <span className="text-right text-[13px] tabular-nums text-muted">{pct}%</span>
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
          <Card tab="CALENDARIO // MES" className="mt-4 grid gap-6 p-5 md:grid-cols-[minmax(0,22rem)_1fr] md:p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="font-display text-lg font-bold text-title first-letter:uppercase">{new Date(month + 'T00:00').toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}</p>
                <div className="flex">
                  <button onClick={() => shiftMonth(-1)} className={btn.icon} aria-label="Mes anterior"><Icon name="left" /></button>
                  <button onClick={() => shiftMonth(1)} className={btn.icon} aria-label="Mes siguiente"><Icon name="right" /></button>
                </div>
              </div>
              <MonthGrid compact month={month} selected={selected} onSelect={setSelected} items={items} />
              <a href={href({ name: 'calendar' })} className={`${btn.ghost} mt-3 -ml-3`}>Abrir el calendario completo</a>
            </div>
            <div className="md:border-l-2 md:border-dashed md:border-line md:pl-6"><DayAgenda date={selected} items={items} /></div>
          </Card>
        </div>
      </div>

      {/* Hoy: la ficha del día es el objeto protagonista */}
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="lift relative min-w-0">
          <BinderClip className="absolute -top-6 right-16 z-10 h-14 w-12" />
          <section aria-labelledby="hoy-title" className="ficha grid min-h-[260px] grid-cols-[minmax(0,1fr)] sm:grid-cols-[104px_minmax(0,1fr)]">
            <div className="flex items-center gap-4 bg-[color-mix(in_srgb,var(--kraft)_40%,transparent)] px-5 py-4 sm:flex-col sm:justify-center sm:gap-1 sm:px-2 sm:py-6 sm:text-center">
              <span className="code text-muted max-sm:hidden">HOY //</span>
              <span className="font-display text-[44px] font-extrabold leading-none tabular-nums text-title sm:text-[52px]">{Number(today.slice(8))}</span>
              <span className="text-[13px] font-semibold capitalize text-muted">{parse(today).toLocaleDateString('es-MX', { weekday: 'long' })}<span className="sm:block"> {parse(today).toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')}</span></span>
              {todays.length > 0 && <span className="ml-auto text-[13px] tabular-nums text-muted sm:ml-0 sm:mt-3">{todays.filter((i) => i.done).length} de {todays.length}</span>}
            </div>
            <div className="relative min-w-0 p-2 sm:p-4">
              <div className="flex items-center justify-between gap-2 px-3 pb-1 pt-2">
                <h3 id="hoy-title" className="font-display text-2xl font-extrabold">Hoy</h3>
                <button onClick={() => openEditor({ defaults: { due_date: today } })} className={btn.ghost}><Icon name="plus" className="h-4 w-4" />Agregar para hoy</button>
              </div>
              {loading ? <Skeleton /> : overdue.length + todays.length === 0 ? (
                <Empty kit={<Kit mood="calm" size={64} />} title="Hoy no tienes nada" body="Aprovecha para adelantar algo de la semana."
                  action={<button onClick={() => openEditor({ defaults: { due_date: today } })} className={btn.outline}>Agregar una actividad para hoy</button>} />
              ) : (
                <ul>
                  {overdue.map((i) => <ItemRow key={i.id} item={i} />)}
                  {todays.sort((a, b) => Number(a.done) - Number(b.done) || (a.due_time ?? '99').localeCompare(b.due_time ?? '99')).map((i) => <ItemRow key={i.id} item={i} showDate={false} />)}
                </ul>
              )}
              {!loading && todays.length > 0 && overdue.length === 0 && todays.every((i) => i.done) && (
                <div className="pointer-events-none absolute right-6 top-4 sm:right-10" aria-live="polite">
                  <Sello big fresh>¡Día cumplido!</Sello>
                </div>
              )}
            </div>
          </section>
        </div>

        <Card tab="AGENDA // 7 DÍAS" className="p-2 sm:p-3">
          <div className="flex items-center justify-between px-3 pb-1 pt-2">
            <h3 className="text-[20px] font-semibold">Próximos 7 días</h3>
            <a href={href({ name: 'calendar' })} className={btn.ghost}>Ver agenda</a>
          </div>
          {loading ? <Skeleton /> : week.length === 0 ? (
            <p className="px-3 py-8 text-center text-[15px] text-muted">No tienes nada en los próximos 7 días.</p>
          ) : (
            <ol className="space-y-1 px-1">
              {groupByDate(week).map(([d, list]) => (
                <li key={d}>
                  <p className="eyebrow px-3 pt-3 first-letter:uppercase">{relative(d)}</p>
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
      className="inline-flex min-h-11 items-center gap-2.5 rounded-full px-3 text-[15px] font-semibold text-muted transition-colors hover:bg-surface hover:text-ink">
      {side === 'left' && tri}<span>{label}</span>{side === 'right' && tri}
    </button>
  )
}

function Stat({ code, label, value, hint, small }: { code: string; label: string; value: number | string; hint: string; small?: boolean }) {
  return (
    <Card tab={code} className="flex min-h-[150px] min-w-0 flex-col justify-between p-4 md:min-h-[180px] md:p-5">
      <p className="text-[15px] font-semibold">{label}</p>
      <div className="mt-3 md:mt-6">
        <p className={`truncate font-display font-extrabold tabular-nums leading-none text-title first-letter:uppercase ${small ? 'text-[17px] md:text-2xl' : 'text-4xl md:text-5xl'}`}>{value}</p>
        <p className="mt-2 truncate text-[13px] text-muted">{hint}</p>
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
