import { useMemo, useState } from 'react'
import { useStore } from '../lib/storeContext'
import { KINDS, KIND_ORDER, type Item, type Kind } from '../lib/types'
import { daysUntil, parse, remaining } from '../lib/dates'
import { Check, Empty, KindDot, Segmented } from '../components/ui'
import { btn, field } from '../lib/styles'
import { Icon } from '../components/Icon'
import { Kit } from '../components/Kit'

type Status = 'pending' | 'done' | 'all'
type Sort = 'date' | 'priority' | 'created'

/** Tabla de actividades (Estado · Actividad · Área · Fecha límite · Días restantes) */
export function TasksView() {
  const { items, areas, toggleItem, openEditor } = useStore()
  const [status, setStatus] = useState<Status>('pending')
  const [area, setArea] = useState('')
  const [kind, setKind] = useState<Kind | ''>('')
  const [sort, setSort] = useState<Sort>('date')
  const [q, setQ] = useState('')

  const rows = useMemo(() => {
    const r = items.filter((i) =>
      (status === 'all' || (status === 'done' ? i.done : !i.done)) &&
      (!area || i.area_id === area) && (!kind || i.kind === kind) &&
      (!q || i.title.toLowerCase().includes(q.toLowerCase())))
    const cmp: Record<Sort, (a: Item, b: Item) => number> = {
      date: (a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999') || (a.due_time ?? '').localeCompare(b.due_time ?? ''),
      priority: (a, b) => b.priority - a.priority,
      created: (a, b) => b.created_at.localeCompare(a.created_at),
    }
    return r.sort(cmp[sort])
  }, [items, status, area, kind, sort, q])

  const counts = { pending: items.filter((i) => !i.done).length, done: items.filter((i) => i.done).length, all: items.length }

  return (
    <div className="view-in pt-2 md:pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Estado" value={status} onChange={setStatus} options={[
          { value: 'pending', label: `Pendientes ${counts.pending}` }, { value: 'done', label: `Hechas ${counts.done}` }, { value: 'all', label: 'Todas' }]} />
        <div className="grid w-full grid-cols-2 gap-2 lg:ml-auto lg:flex lg:w-auto">
          <label htmlFor="t-q" className="sr-only">Buscar</label>
          <input id="t-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar…" className={`${field} col-span-2 lg:w-44!`} />
          <label htmlFor="t-area" className="sr-only">Área</label>
          <select id="t-area" value={area} onChange={(e) => setArea(e.target.value)} className={`${field} lg:w-auto!`}>
            <option value="">Todas las áreas</option>{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <label htmlFor="t-kind" className="sr-only">Tipo</label>
          <select id="t-kind" value={kind} onChange={(e) => setKind(e.target.value as Kind | '')} className={`${field} lg:w-auto!`}>
            <option value="">Todos los tipos</option>{KIND_ORDER.map((k) => <option key={k} value={k}>{KINDS[k].plural}</option>)}
          </select>
          <label htmlFor="t-sort" className="sr-only">Ordenar</label>
          <select id="t-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${field} col-span-2 lg:w-auto!`}>
            <option value="date">Por fecha</option><option value="priority">Por prioridad</option><option value="created">Recientes</option>
          </select>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-panel">
        {/* Encabezado de tabla (escritorio) */}
        <div className="hidden grid-cols-[4.75rem_minmax(0,1fr)_9rem_9rem_8rem_9rem] items-center border-b border-line px-2 text-xs text-muted md:grid">
          <span className="eyebrow px-3 py-3 text-[10px]">Estado</span>
          <span className="eyebrow py-3 text-[10px]">Actividad</span>
          <span className="eyebrow py-3 text-[10px]">Tipo</span>
          <span className="eyebrow py-3 text-[10px]">Área</span>
          <span className="eyebrow py-3 text-[10px]">Fecha límite</span>
          <span className="eyebrow py-3 text-right pr-4 text-[10px]">Días restantes</span>
        </div>
        {rows.length === 0 ? (
          <Empty kit={<Kit mood={status === 'pending' && counts.all ? 'happy' : 'calm'} size={64} />}
            title={status === 'pending' && counts.all ? 'Nada pendiente' : 'Sin resultados'}
            body={status === 'pending' && counts.all ? 'Kit está orgulloso. Todo al día.' : 'Crea una actividad o cambia los filtros.'}
            action={<button onClick={() => openEditor({})} className={btn.outline}><Icon name="plus" className="h-4 w-4" />Nueva actividad</button>} />
        ) : (
          <ul className="stagger divide-y divide-line">
            {rows.map((i) => {
              const a = areas.find((x) => x.id === i.area_id)
              const n = i.due_date ? daysUntil(i.due_date) : null
              return (
                <li key={i.id} className="group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center px-2 transition-colors hover:bg-surface/60 md:grid-cols-[4.75rem_minmax(0,1fr)_9rem_9rem_8rem_9rem]">
                  <span className="flex justify-center px-2 md:justify-start md:pl-5"><Check item={i} onToggle={() => toggleItem(i)} color={a?.color} /></span>
                  <button onClick={() => openEditor({ item: i })} className="min-w-0 py-3.5 text-left">
                    <span className="block truncate"><span className={`strike ${i.done ? 'is-done text-muted' : ''}`}>{i.title}</span></span>
                    <span className="mt-0.5 flex items-center gap-2 text-xs text-muted md:hidden">
                      <KindDot kind={i.kind} />{KINDS[i.kind].label}{a && <> · {a.name}</>}
                    </span>
                  </button>
                  <span className="hidden items-center gap-2 text-sm text-muted md:flex"><KindDot kind={i.kind} />{KINDS[i.kind].label}</span>
                  <span className="hidden min-w-0 items-center gap-2 text-sm text-muted md:flex">{a ? <><span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: a.color }} /><span className="truncate">{a.name}</span></> : '—'}</span>
                  <span className="hidden text-sm tabular-nums text-muted md:block">
                    {i.due_date ? parse(i.due_date).toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '') : '—'}{i.due_time && <span className="ml-1 opacity-70">{i.due_time}</span>}
                  </span>
                  <span className="pr-3 text-right text-xs tabular-nums md:pr-4 md:text-sm">
                    {i.done ? <span className="text-muted">Hecha</span> : n === null ? <span className="text-muted">—</span> : (
                      <span className={n < 0 ? 'font-medium text-accent-ink' : n <= 2 ? 'text-ink' : 'text-muted'}>{remaining(i.due_date!)}</span>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-muted">
          <button onClick={() => openEditor({})} className="inline-flex items-center gap-2 hover:text-ink"><Icon name="plus" className="h-4 w-4" />Nueva actividad</button>
          <span className="eyebrow text-[10px]">Recuento {rows.length}</span>
        </div>
      </div>
    </div>
  )
}
