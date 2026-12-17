import { useState } from 'react'
import { useStore } from '../lib/storeContext'
import type { Item } from '../lib/types'
import { addDays, iso, longDate, parse, startOfWeek, todayIso, WEEKDAYS } from '../lib/dates'
import { KindDot } from './ui'
import { btn } from '../lib/styles'
import { byDate } from '../lib/group'
import { ItemRow } from './ItemRow'
import { Icon } from './Icon'

function monthCells(month: string) {
  const first = parse(month.slice(0, 8) + '01')
  const start = startOfWeek(iso(first))
  return Array.from({ length: 42 }, (_, i) => addDays(start, i))
}

/** Vista mensual. compact = solo indicadores; full = actividades dentro del día */
export function MonthGrid({ month, selected, onSelect, items, compact = false }: {
  month: string; selected: string; onSelect: (d: string) => void; items: Item[]; compact?: boolean
}) {
  const { areas } = useStore()
  const map = byDate(items)
  const today = todayIso()
  const cells = monthCells(month)
  const rows = cells.slice(35).every((d) => d.slice(5, 7) !== month.slice(5, 7)) ? cells.slice(0, 35) : cells
  const color = (i: Item) => areas.find((a) => a.id === i.area_id)?.color

  return (
    <div role="grid" aria-label="Mes" className="select-none">
      <div role="row" className="grid grid-cols-7">
        {WEEKDAYS.map((d) => <div key={d} role="columnheader" className="eyebrow pb-2 text-center">{compact ? d[0] : d}</div>)}
      </div>
      <div className={`grid grid-cols-7 ${compact ? 'gap-y-1' : 'overflow-hidden rounded-[20px] bg-line gap-px shadow-1'}`}>
        {rows.map((d) => {
          const inMonth = d.slice(5, 7) === month.slice(5, 7)
          const list = map.get(d) ?? []
          const pending = list.filter((i) => !i.done)
          const isSel = d === selected
          const isToday = d === today
          if (compact) {
            return (
              <button key={d} role="gridcell" aria-selected={isSel} aria-label={`${longDate(d)}${pending.length ? `, ${pending.length} pendientes` : ''}`}
                onClick={() => onSelect(d)}
                className={`relative mx-auto flex h-11 w-11 flex-col items-center justify-center rounded-full text-sm tabular-nums transition-colors duration-150 ${
                  isSel ? 'text-[#fffdf6] dark:text-[#16336f]' : inMonth ? 'hover:bg-surface' : 'text-muted/50 hover:bg-surface'}`}>
                {isSel && <span key={d} aria-hidden className="day-pick absolute inset-0 rounded-full bg-[#16336f] dark:bg-[#efedde]" />}
                <span className={`relative ${isToday && !isSel ? 'font-bold text-title underline decoration-2 underline-offset-4' : ''}`}>{Number(d.slice(8))}</span>
                <span className="relative mt-0.5 flex h-1.5 gap-[3px]">
                  {pending.slice(0, 3).map((i) => <span key={i.id} className="h-1 w-1 rounded-full" style={{ background: isSel ? 'currentColor' : color(i) ?? 'var(--ink)' }} />)}
                </span>
              </button>
            )
          }
          return (
            <div key={d} role="gridcell" aria-selected={isSel}
              onClick={() => onSelect(d)}
              className={`group relative min-h-[104px] cursor-pointer p-1.5 transition-colors duration-150 ${inMonth ? 'bg-panel' : 'bg-paper'} ${isSel ? 'bg-surface' : 'hover:bg-surface/60'}`}>
              <div className="flex items-center justify-between px-1">
                <span className={`relative flex h-7 w-7 items-center justify-center rounded-full text-[13px] tabular-nums ${
                  isToday ? 'bg-[#16336f] font-semibold text-[#fffdf6] dark:bg-[#efedde] dark:text-[#16336f]' : inMonth ? '' : 'text-muted/50'}`}>
                  {isSel && !isToday && <span key={d} aria-hidden className="day-pick absolute inset-0 rounded-full ring-1 ring-ink" />}
                  {Number(d.slice(8))}
                </span>
              </div>
              <ul className="mt-1 space-y-0.5">
                {list.slice(0, 3).map((i) => (
                  <li key={i.id} className={`flex items-center gap-1.5 truncate rounded-md px-1.5 py-[3px] text-[13px] leading-tight ${i.done ? 'text-muted line-through' : ''}`}
                    style={{ background: `color-mix(in srgb, ${color(i) ?? 'var(--ink)'} ${i.done ? 4 : 10}%, transparent)` }}>
                    <KindDot kind={i.kind} className="shrink-0 scale-75" />
                    {i.due_time && <span className="tabular-nums text-muted">{i.due_time}</span>}
                    <span className="truncate">{i.title}</span>
                  </li>
                ))}
                {list.length > 3 && <li className="px-1.5 text-[13px] text-muted">+{list.length - 3} más</li>}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Vista semanal: 7 columnas con actividades */
export function WeekGrid({ anchor, selected, onSelect, items }: { anchor: string; selected: string; onSelect: (d: string) => void; items: Item[] }) {
  const map = byDate(items)
  const start = startOfWeek(anchor)
  const today = todayIso()
  return (
    <div className="grid gap-3 md:grid-cols-7 md:gap-px md:overflow-hidden md:rounded-[20px] md:bg-line md:shadow-1">
      {Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((d, i) => {
        const list = map.get(d) ?? []
        return (
          <div key={d} onClick={() => onSelect(d)}
            className={`min-h-[120px] cursor-pointer rounded-[20px] bg-panel p-2 shadow-1 md:min-h-[420px] md:rounded-none md:shadow-none ${d === selected ? 'md:bg-surface' : 'hover:bg-surface/50'}`}>
            <div className="mb-2 flex items-baseline gap-2 px-1">
              <span className="eyebrow">{WEEKDAYS[i]}</span>
              <span className={`font-display text-lg tabular-nums ${d === today ? 'text-title underline decoration-2 underline-offset-4' : ''}`}>{Number(d.slice(8))}</span>
            </div>
            <ul className="space-y-1">
              {list.map((it) => <MiniItem key={it.id} item={it} />)}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

function MiniItem({ item }: { item: Item }) {
  const { areas, openEditor } = useStore()
  const c = areas.find((a) => a.id === item.area_id)?.color ?? 'var(--ink)'
  return (
    <li>
      <button onClick={(e) => { e.stopPropagation(); openEditor({ item }) }}
        className={`w-full rounded-xl px-2.5 py-2 text-left text-[13px] leading-snug transition-colors hover:bg-surface ${item.done ? 'text-muted line-through' : ''}`}
        style={{ background: `color-mix(in srgb, ${c} 9%, transparent)` }}>
        {item.due_time && <span className="block tabular-nums text-[13px] text-muted">{item.due_time}</span>}
        <span className="flex items-center gap-1.5"><span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: c }} />{item.title}</span>
      </button>
    </li>
  )
}

/** Panel del día seleccionado: actividades + alta rápida */
export function DayAgenda({ date, items, onClose }: { date: string; items: Item[]; onClose?: () => void }) {
  const { saveItem, areas } = useStore()
  const [title, setTitle] = useState('')
  const list = byDate(items).get(date) ?? []
  const timed = list.filter((i) => i.due_time)
  const allDay = list.filter((i) => !i.due_time)
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{date === todayIso() ? 'Hoy' : 'Día'}</p>
          <h3 className="font-display text-xl font-bold first-letter:uppercase">{longDate(date)}</h3>
        </div>
        {onClose && <button onClick={onClose} className={btn.icon} aria-label="Cerrar panel"><Icon name="x" /></button>}
      </div>

      <form className="mt-4" onSubmit={async (e) => {
        e.preventDefault(); const t = title.trim(); if (!t) return
        await saveItem({ title: t, kind: 'task', area_id: areas[0]?.id ?? null, due_date: date, due_time: null, priority: 1, notes: null }); setTitle('')
      }}>
        <label htmlFor={`add-${date}`} className="sr-only">Agregar actividad a este día</label>
        <div className="flex min-h-12 items-center gap-2 rounded-[16px] border-2 border-dashed border-line-strong px-4 focus-within:border-solid focus-within:border-[var(--indigo)] dark:focus-within:border-lila">
          <Icon name="plus" className="h-4 w-4 text-muted" />
          <input id={`add-${date}`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Agregar a este día" className="w-full bg-transparent outline-none placeholder:text-muted" />
        </div>
      </form>

      {list.length === 0 ? (
        <p className="mt-8 text-center text-[15px] text-muted">Este día está libre. Escribe arriba para agregar algo.</p>
      ) : (
        <div className="mt-4 space-y-4">
          {allDay.length > 0 && (
            <div>
              <p className="eyebrow mb-1 px-3">Todo el día</p>
              <ul className="-mx-3">{allDay.map((i) => <ItemRow key={i.id} item={i} showDate={false} />)}</ul>
            </div>
          )}
          {timed.length > 0 && (
            <div>
              <p className="eyebrow mb-1 px-3">Con hora</p>
              <ul className="-mx-3">{timed.map((i) => <ItemRow key={i.id} item={i} showDate={false} />)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
