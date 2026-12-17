import { useState } from 'react'
import { useStore } from '../lib/storeContext'
import { addDays, iso, longDate, monthTitle, parse, startOfWeek, todayIso } from '../lib/dates'
import { KINDS, KIND_ORDER, type Kind } from '../lib/types'
import { MonthGrid, WeekGrid, DayAgenda } from '../components/CalendarParts'
import { Icon } from '../components/Icon'
import { Card, KindDot, Segmented } from '../components/ui'
import { btn } from '../lib/styles'

type Mode = 'month' | 'week' | 'day'

export function CalendarView() {
  const { items, openEditor } = useStore()
  const [mode, setMode] = useState<Mode>(() => (innerWidth < 768 ? 'week' : 'month'))
  const [anchor, setAnchor] = useState(todayIso)
  const [selected, setSelected] = useState(todayIso)
  const [hidden, setHidden] = useState<Set<Kind>>(new Set())
  const visible = items.filter((i) => !hidden.has(i.kind))

  function shift(n: number) {
    if (mode === 'month') { const d = parse(anchor); d.setDate(1); d.setMonth(d.getMonth() + n); setAnchor(iso(d)) }
    else { const next = addDays(anchor, n * (mode === 'week' ? 7 : 1)); setAnchor(next); if (mode === 'day') setSelected(next) }
  }
  const select = (d: string) => { setSelected(d); if (mode === 'day') setAnchor(d) }
  const title = mode === 'month' ? monthTitle(anchor)
    : mode === 'week' ? `${parse(startOfWeek(anchor)).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} – ${parse(addDays(startOfWeek(anchor), 6)).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}`
    : longDate(anchor)

  return (
    <div className="view-in pt-2 md:pt-4">
      {/* Barra de herramientas */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center">
          <button onClick={() => shift(-1)} className={btn.icon} aria-label={mode === 'month' ? 'Mes anterior' : mode === 'week' ? 'Semana anterior' : 'Día anterior'}><Icon name="left" /></button>
          <button onClick={() => { setAnchor(todayIso()); setSelected(todayIso()) }} className={btn.outline}>Hoy</button>
          <button onClick={() => shift(1)} className={btn.icon} aria-label={mode === 'month' ? 'Mes siguiente' : mode === 'week' ? 'Semana siguiente' : 'Día siguiente'}><Icon name="right" /></button>
        </div>
        <h2 key={title} className="view-in min-w-0 font-display text-2xl font-extrabold first-letter:uppercase">{title}</h2>
        <div className="ml-auto">
          <Segmented label="Vista" value={mode} onChange={(m) => { setMode(m); if (m === 'day') setAnchor(selected) }}
            options={[{ value: 'month', label: 'Mes' }, { value: 'week', label: 'Semana' }, { value: 'day', label: 'Día' }]} />
        </div>
      </div>

      {/* Leyenda / filtros por tipo */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Mostrar tipos">
        {KIND_ORDER.map((k) => {
          const on = !hidden.has(k)
          return (
            <button key={k} aria-pressed={on} onClick={() => setHidden((h) => { const n = new Set(h); if (on) n.add(k); else n.delete(k); return n })}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 text-[13px] font-semibold transition-colors ${on ? 'bg-panel text-ink shadow-1' : 'border-[1.5px] border-dashed border-line-strong text-muted'}`}>
              <KindDot kind={k} />{KINDS[k].plural}
            </button>
          )
        })}
        <button onClick={() => openEditor({ defaults: { due_date: selected } })} className={`${btn.ghost} ml-auto`}>
          <Icon name="plus" className="h-4 w-4" />Agregar el {parse(selected).getDate()}
        </button>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div key={mode} className="view-in min-w-0">
          {mode === 'month' && (
            <>
              <div className="hidden md:block"><MonthGrid month={anchor} selected={selected} onSelect={select} items={visible} /></div>
              <Card tab="CALENDARIO // MES" className="p-4 md:hidden"><MonthGrid compact month={anchor} selected={selected} onSelect={select} items={visible} /></Card>
            </>
          )}
          {mode === 'week' && <WeekGrid anchor={anchor} selected={selected} onSelect={select} items={visible} />}
          {mode === 'day' && (
            <Card tab="DÍA // AGENDA" className="p-5 md:p-7"><DayAgenda date={anchor} items={visible} /></Card>
          )}
        </div>

        {/* Panel del día seleccionado */}
        {mode !== 'day' && (
          <aside aria-label="Día seleccionado">
            <Card key={selected} tab={`DÍA // ${selected.slice(8)}.${selected.slice(5, 7)}`} className="view-in p-5 lg:sticky lg:top-24"><DayAgenda date={selected} items={visible} /></Card>
          </aside>
        )}
      </div>
    </div>
  )
}
