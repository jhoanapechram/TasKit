import { useState } from 'react'
import { useStore } from '../lib/storeContext'
import { href } from '../lib/router'
import { AREA_COLORS } from '../lib/types'
import { relative, todayIso } from '../lib/dates'
import { Empty } from '../components/ui'
import { btn, field } from '../lib/styles'
import { Icon } from '../components/Icon'
import { Kit } from '../components/Kit'
import { ItemRow } from '../components/ItemRow'

export function AreasView() {
  const { areas, items, addArea } = useStore()
  const [name, setName] = useState('')
  const today = todayIso()
  async function create(e: React.FormEvent) {
    e.preventDefault(); const v = name.trim(); if (!v) return
    await addArea(v); setName('')
  }
  return (
    <div className="view-in pt-2 md:pt-4">
      <p className="max-w-lg text-muted">Cada área agrupa tus materias, proyectos o espacios personales. Toca una para ver y organizar sus actividades.</p>
      <div className="stagger mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((a) => {
          const all = items.filter((i) => i.area_id === a.id)
          const done = all.filter((i) => i.done).length
          const pct = all.length ? Math.round((done / all.length) * 100) : 0
          const next = all.filter((i) => !i.done && i.due_date && i.due_date >= today).sort((x, y) => x.due_date!.localeCompare(y.due_date!))[0]
          return (
            <a key={a.id} href={href({ name: 'area', id: a.id })}
              className="group relative flex min-h-[176px] flex-col overflow-hidden rounded-2xl border border-line bg-panel p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong">
              <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: a.color }} />
              <div className="flex items-start justify-between">
                <h3 className="font-display text-xl font-medium">{a.name}</h3>
                <Icon name="right" className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="mt-1 text-sm text-muted">{all.length - done} pendientes · {done} hechas</p>
              <div className="mt-auto pt-6">
                <div className="mb-2 flex items-center justify-between text-xs text-muted">
                  <span className="truncate">{next ? <>Próximo: <span className="text-ink">{next.title}</span> · {relative(next.due_date!)}</> : 'Sin fechas próximas'}</span>
                  <span className="ml-3 tabular-nums">{pct}%</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-surface">
                  <div className="h-full origin-left rounded-full transition-transform duration-700 ease-out-soft" style={{ background: a.color, transform: `scaleX(${pct / 100})` }} />
                </div>
              </div>
            </a>
          )
        })}
        <form onSubmit={create} className="flex min-h-[176px] flex-col justify-center rounded-2xl border border-dashed border-line-strong p-5">
          <label htmlFor="new-area-card" className="eyebrow">Nueva área</label>
          <input id="new-area-card" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Cálculo II" className={`${field} mt-3`} />
          <button disabled={!name.trim()} className={`${btn.primary} mt-3 self-start`}><Icon name="plus" className="h-4 w-4" />Crear</button>
        </form>
      </div>
    </div>
  )
}

export function AreaDetail({ id }: { id: string }) {
  const { areas, items, updateArea, removeArea, saveItem, openEditor } = useStore()
  const area = areas.find((a) => a.id === id)
  const [title, setTitle] = useState('')
  const [showDone, setShowDone] = useState(false)
  if (!area) return <Empty kit={<Kit mood="sad" size={72} />} title="Esta área ya no existe" action={<a href="#/areas" className={btn.outline}>Ver áreas</a>} />

  const all = items.filter((i) => i.area_id === id)
  const pending = all.filter((i) => !i.done).sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'))
  const done = all.filter((i) => i.done)
  const pct = all.length ? Math.round((done.length / all.length) * 100) : 0

  return (
    <div className="view-in pt-2 md:pt-4">
      <a href="#/areas" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" className="h-4 w-4" />Áreas</a>
      <header className="mt-4 flex flex-wrap items-end gap-6">
        <div className="min-w-0 flex-1">
          <label htmlFor="area-name" className="sr-only">Nombre del área</label>
          <input id="area-name" defaultValue={area.name} key={area.id}
            onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== area.name) updateArea(area.id, { name: v }) }}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
            className="w-full bg-transparent font-display text-[2.4rem] font-medium leading-tight outline-none md:text-5xl" />
          <div className="mt-3 flex items-center gap-1.5" role="radiogroup" aria-label="Color del área">
            {AREA_COLORS.map((c) => (
              <button key={c.value} role="radio" aria-checked={area.color === c.value} aria-label={c.name} title={c.name}
                onClick={() => updateArea(area.id, { color: c.value })}
                className={`h-6 w-6 rounded-full transition-transform hover:scale-110 ${area.color === c.value ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : ''}`}
                style={{ background: c.value }} />
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-5xl font-medium tabular-nums">{pct}<span className="text-2xl text-muted">%</span></p>
          <p className="text-sm text-muted">{done.length} de {all.length} hechas</p>
        </div>
      </header>
      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-surface" role="progressbar" aria-label="Avance del área" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full origin-left rounded-full transition-transform duration-700 ease-out-soft" style={{ background: area.color, transform: `scaleX(${pct / 100})` }} />
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-panel p-2 sm:p-3">
        <form className="p-2" onSubmit={async (e) => {
          e.preventDefault(); const t = title.trim(); if (!t) return
          await saveItem({ title: t, kind: 'task', area_id: area.id, due_date: null, due_time: null, priority: 1, notes: null }); setTitle('')
        }}>
          <label htmlFor="area-add" className="sr-only">Agregar a {area.name}</label>
          <div className="flex items-center gap-2">
            <input id="area-add" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`Agregar a ${area.name}…`} className={`${field} h-11`} />
            <button type="button" onClick={() => openEditor({ defaults: { area_id: area.id, title } })} className={btn.icon} aria-label="Más opciones" title="Fecha, tipo y más">
              <Icon name="more" />
            </button>
          </div>
        </form>
        {pending.length === 0 ? (
          <Empty kit={<Kit mood={all.length ? 'happy' : 'calm'} size={64} />} title={all.length ? 'Área al día' : 'Área vacía'}
            body={all.length ? 'Todo hecho aquí. Buen trabajo.' : 'Agrega tareas, entregas o eventos de esta área.'} />
        ) : (
          <ul className="stagger">{pending.map((i) => <ItemRow key={i.id} item={i} showArea={false} />)}</ul>
        )}
        {done.length > 0 && (
          <div className="border-t border-line px-1 pt-2">
            <button onClick={() => setShowDone(!showDone)} aria-expanded={showDone} className={btn.ghost}>
              <Icon name="down" className={`h-4 w-4 transition-transform ${showDone ? '' : '-rotate-90'}`} />Hechas ({done.length})
            </button>
            <div className={`expand ${showDone ? 'is-open' : ''}`} inert={!showDone}><div><ul>{done.map((i) => <ItemRow key={i.id} item={i} showArea={false} />)}</ul></div></div>
          </div>
        )}
      </div>

      <button onClick={() => removeArea(area)} className={`${btn.ghost} mt-6 hover:text-accent-ink`}><Icon name="trash" className="h-4 w-4" />Borrar área</button>
    </div>
  )
}
