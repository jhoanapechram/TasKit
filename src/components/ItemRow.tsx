import type { Item } from '../lib/types'
import { useStore } from '../lib/storeContext'
import { relative, daysUntil } from '../lib/dates'
import { Check, KindDot } from './ui'
import { Icon } from './Icon'

/** Fila de actividad reutilizable: completar, abrir detalle, metadatos sutiles */
export function ItemRow({ item, showArea = true, showDate = true, compact = false }: {
  item: Item; showArea?: boolean; showDate?: boolean; compact?: boolean
}) {
  const { areas, toggleItem, openEditor } = useStore()
  const area = areas.find((a) => a.id === item.area_id)
  const overdue = !item.done && item.due_date && daysUntil(item.due_date) < 0
  return (
    <li className={`group relative flex items-center gap-3 rounded-xl px-3 transition-colors duration-150 hover:bg-surface ${compact ? 'min-h-11' : 'min-h-[52px]'}`}>
      <Check item={item} onToggle={() => toggleItem(item)} color={area?.color} />
      <button onClick={() => openEditor({ item })} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left" aria-label={`Abrir “${item.title}”`}>
        <span className="min-w-0 flex-1">
          <span className="block truncate"><span className={`strike ${item.done ? 'is-done text-muted' : ''}`}>{item.title}</span></span>
          {!compact && (showArea && area || item.kind !== 'task') && (
            <span className="mt-0.5 flex items-center gap-2 text-xs text-muted">
              {item.kind !== 'task' && <><KindDot kind={item.kind} />{item.kind === 'deadline' ? 'Entrega' : item.kind === 'event' ? 'Evento' : 'Recordatorio'}</>}
              {showArea && area && <><span aria-hidden className="h-1 w-1 rounded-full" style={{ background: area.color }} />{area.name}</>}
            </span>
          )}
        </span>
        {item.priority === 2 && !item.done && <span className="text-xs font-medium text-accent-ink" title="Prioridad alta">Alta</span>}
        {item.due_time && <span className="hidden text-xs tabular-nums text-muted sm:inline">{item.due_time}</span>}
        {showDate && item.due_date && (
          <span className={`shrink-0 text-xs tabular-nums ${overdue ? 'font-medium text-accent-ink' : 'text-muted'}`}>{relative(item.due_date)}</span>
        )}
        <Icon name="right" className="h-4 w-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
    </li>
  )
}
