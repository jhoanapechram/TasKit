import { useState } from 'react'
import type { Item } from '../lib/types'
import { useStore } from '../lib/storeContext'
import { relative, daysUntil } from '../lib/dates'
import { Check, KindDot } from './ui'
import { Icon } from './Icon'

/** Sello "Hecha": el momento con autor al completar una actividad */
export function Sello({ fresh, children = 'Hecha', big = false }: { fresh?: boolean; children?: string; big?: boolean }) {
  return <span className={`sello ${big ? 'sello--grande text-2xl md:text-3xl' : 'text-[12px]'} ${fresh ? 'sello--in' : ''}`}>{children}</span>
}

/** Fila de actividad reutilizable: completar, abrir ficha, metadatos sutiles */
export function ItemRow({ item, showArea = true, showDate = true, compact = false }: {
  item: Item; showArea?: boolean; showDate?: boolean; compact?: boolean
}) {
  const { areas, toggleItem, openEditor } = useStore()
  const [fresh, setFresh] = useState(false)
  const area = areas.find((a) => a.id === item.area_id)
  const overdue = !item.done && item.due_date && daysUntil(item.due_date) < 0
  return (
    <li className={`group relative flex items-center gap-3 rounded-2xl px-3 transition-colors duration-150 hover:bg-surface ${compact ? 'min-h-12' : 'min-h-[56px]'}`}>
      <Check item={item} onToggle={() => { setFresh(!item.done); toggleItem(item) }} color={area?.color} />
      <button onClick={() => openEditor({ item })} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left" aria-label={`Abrir ficha de “${item.title}”`}>
        <span className="min-w-0 flex-1">
          <span className="block truncate"><span className={`strike ${item.done ? 'is-done text-muted' : ''}`}>{item.title}</span></span>
          {!compact && (showArea && area || item.kind !== 'task') && (
            <span className="mt-0.5 flex items-center gap-3 text-[13px] text-muted">
              {item.kind !== 'task' && <span className="inline-flex items-center gap-1.5"><KindDot kind={item.kind} />{item.kind === 'deadline' ? 'Entrega' : item.kind === 'event' ? 'Evento' : 'Recordatorio'}</span>}
              {showArea && area && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: area.color }} />{area.name}</span>}
            </span>
          )}
        </span>
        {item.done ? <Sello fresh={fresh} /> : <>
          {item.priority === 2 && <span className="estado estado--espera !py-0 text-[12px]" title="Prioridad alta">Alta</span>}
          {item.due_time && <span className="hidden text-[13px] tabular-nums text-muted sm:inline">{item.due_time}</span>}
          {showDate && item.due_date && (
            <span className={`shrink-0 text-[13px] tabular-nums ${overdue ? 'estado estado--accion' : 'text-muted'}`}>{overdue ? <><Icon name="clock" className="h-3.5 w-3.5" />{relative(item.due_date)}</> : relative(item.due_date)}</span>
          )}
        </>}
        <Icon name="right" className="h-4 w-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
    </li>
  )
}
