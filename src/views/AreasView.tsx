// Librero: cada área es un libro. Al tocar uno, sale del estante, gira y se abre.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useStore } from '../lib/storeContext'
import { href, navigate } from '../lib/router'
import { AREA_COLORS, type Area } from '../lib/types'
import { relative, todayIso } from '../lib/dates'
import { playBookOpen, playBookPull } from '../lib/sound'
import { Empty } from '../components/ui'
import { btn, field } from '../lib/styles'
import { Icon } from '../components/Icon'
import { Kit } from '../components/Kit'
import { ItemRow } from '../components/ItemRow'
import { Spine, Cover } from '../components/Book'
import { sparkleAt } from '../lib/sparkle'

import { reduced } from '../lib/sparkle'

export function AreasView() {
  const { areas, items, addArea } = useStore()
  const shelfRef = useRef<HTMLDivElement>(null)
  const [perRow, setPerRow] = useState(8)
  const [opening, setOpening] = useState<{ area: Area; rect: DOMRect } | null>(null)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const today = todayIso()

  useEffect(() => {
    const el = shelfRef.current; if (!el) return
    const ro = new ResizeObserver(([e]) => setPerRow(Math.max(3, Math.floor((e.contentRect.width - 32) / 76))))
    ro.observe(el); return () => ro.disconnect()
  }, [])

  const books = areas.map((a, i) => {
    const all = items.filter((x) => x.area_id === a.id)
    const done = all.filter((x) => x.done).length
    return { area: a, all: all.length, done, pending: all.length - done, pct: all.length ? Math.round((done / all.length) * 100) : 0,
      height: 196 + ((a.name.length * 7 + i * 13) % 5) * 12, width: 54 + Math.min(all.length, 8) * 2.5 }
  })
  const slots: (typeof books[number] | 'new')[] = [...books, 'new']
  const rows: typeof slots[] = []
  for (let i = 0; i < slots.length; i += perRow) rows.push(slots.slice(i, i + perRow))

  function open(area: Area, el: HTMLElement) {
    if (reduced()) { navigate({ name: 'area', id: area.id }, false); return }
    setOpening({ area, rect: el.getBoundingClientRect() })
  }

  return (
    <div className="pt-2 md:pt-4">
      <p className="max-w-lg text-muted">Tu librero. Cada libro es un área: una materia, un proyecto o algo personal. Toca uno para abrirlo.</p>

      <div ref={shelfRef} className="mt-8 space-y-10">
        {rows.map((row, r) => (
          <div key={r} className="shelf relative">
            <div className="flex items-end gap-[10px] px-4">
              {row.map((b, i) => b === 'new' ? (
                <div key="new" className="flex items-end">
                  {adding ? (
                    <form className="w-56 pb-2" onSubmit={async (e) => { e.preventDefault(); const v = name.trim(); if (!v) return; await addArea(v); setName(''); setAdding(false) }}>
                      <label htmlFor="new-book" className="eyebrow">Nuevo libro</label>
                      <input id="new-book" autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => !name && setAdding(false)}
                        placeholder="Ej. Cálculo II" className={`${field} mt-2`} />
                    </form>
                  ) : (
                    <button onClick={() => setAdding(true)} aria-label="Nueva área"
                      className="flex h-[196px] w-[54px] items-center justify-center rounded-[3px] border border-dashed border-line-strong text-muted transition-colors hover:border-ink hover:text-ink">
                      <Icon name="plus" />
                    </button>
                  )}
                </div>
              ) : (
                <a key={b.area.id} href={href({ name: 'area', id: b.area.id })}
                  onClick={(e) => { e.preventDefault(); open(b.area, e.currentTarget.firstElementChild as HTMLElement) }}
                  aria-label={`${b.area.name}: ${b.pending} pendientes, ${b.pct}% hecho`}
                  className={`book group relative block ${opening?.area.id === b.area.id ? 'invisible' : ''}`}
                  style={{ animationDelay: `${(r * perRow + i) * 45}ms`, transform: `rotate(${i % 5 === 3 ? -2.5 : 0}deg)`, transformOrigin: 'bottom left' }}>
                  <Spine area={b.area} height={b.height} width={b.width} pct={b.pct} pending={b.pending} />
                </a>
              ))}
            </div>
            <div aria-hidden className="shelf-board" />
          </div>
        ))}
      </div>

      {/* Lista accesible y resumen debajo del librero */}
      <ul className="mt-12 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {books.map((b) => {
          const next = items.filter((x) => x.area_id === b.area.id && !x.done && x.due_date && x.due_date >= today).sort((x, y) => x.due_date!.localeCompare(y.due_date!))[0]
          return (
            <li key={b.area.id} className="flex items-center gap-3 border-b border-line py-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: b.area.color }} />
              <span className="min-w-0 flex-1 truncate">{b.area.name}</span>
              <span className="truncate text-xs text-muted">{next ? `${next.title} · ${relative(next.due_date!)}` : `${b.pct}%`}</span>
            </li>
          )
        })}
      </ul>

      {opening && <OpeningBook area={opening.area} from={opening.rect} />}
    </div>
  )
}

/** Animación: el libro sale, viaja al centro girando hasta mostrar la portada, y se abre */
function OpeningBook({ area, from }: { area: Area; from: DOMRect }) {
  const wrap = useRef<HTMLDivElement>(null)
  const book = useRef<HTMLDivElement>(null)
  const cover = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const W = Math.min(300, innerWidth * 0.62), H = W * 1.38
    const tx = innerWidth / 2 - W / 2, ty = innerHeight / 2 - H / 2
    const b = book.current!, c = cover.current!, v = veil.current!
    Object.assign(b.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` })
    const ease = 'cubic-bezier(.22,1,.36,1)'
    let cancelled = false
    ;(async () => {
      playBookPull()
      v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' })
      await b.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-28px) rotate(-3deg)' }], { duration: 260, easing: ease, fill: 'forwards' }).finished
      if (cancelled) return
      await b.animate([
        { left: `${from.left}px`, top: `${from.top - 28}px`, width: `${from.width}px`, height: `${from.height}px`, transform: 'rotateY(72deg) rotate(-3deg)' },
        { left: `${tx}px`, top: `${ty}px`, width: `${W}px`, height: `${H}px`, transform: 'rotateY(0deg) rotate(0)' },
      ], { duration: 700, easing: ease, fill: 'forwards' }).finished
      if (cancelled) return
      playBookOpen()
      sparkleAt(tx + W, ty + H / 2)
      await c.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-168deg)' }], { duration: 760, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }).finished
      if (cancelled) return
      await b.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).finished
      if (!cancelled) navigate({ name: 'area', id: area.id }, false)
    })()
    return () => { cancelled = true }
  }, [area.id, from])

  return (
    <div ref={wrap} className="fixed inset-0 z-50" aria-live="polite">
      <span className="sr-only">Abriendo {area.name}</span>
      <div ref={veil} className="absolute inset-0 bg-paper/85 opacity-0 backdrop-blur-[2px]" />
      <div className="absolute inset-0 [perspective:1600px]">
        <div ref={book} className="absolute [transform-style:preserve-3d]">
          {/* Páginas interiores */}
          <div className="absolute inset-0 rounded-[3px_8px_8px_3px] bg-[#fbf6ea] shadow-2" style={{ boxShadow: 'inset 6px 0 12px -6px rgb(0 0 0/.25), var(--shadow-2)' }}>
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-[#2a2826]">
              <span className="eyebrow text-[#6b665d]">Capítulo</span>
              <span className="font-display text-xl">{area.name}</span>
              <span className="space-y-2 pt-3">{[0, 1, 2, 3].map((i) => <span key={i} className="block h-px w-32 bg-[#d9cfbd]" />)}</span>
            </div>
          </div>
          {/* Portada que gira */}
          <div ref={cover} className="absolute inset-0 origin-left [transform-style:preserve-3d]">
            <Cover area={area} />
            <div className="absolute inset-0 rounded-[10px_4px_4px_10px] bg-[#efe6d4] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Área abierta: libro de dos páginas */
export function AreaDetail({ id }: { id: string }) {
  const { areas, items, updateArea, removeArea, saveItem, openEditor } = useStore()
  const area = areas.find((a) => a.id === id)
  const [title, setTitle] = useState('')
  const [showDone, setShowDone] = useState(false)
  if (!area) return <Empty kit={<Kit mood="sad" size={72} />} title="Este libro ya no está en el librero" action={<a href="#/areas" className={btn.outline}>Ver librero</a>} />

  const all = items.filter((i) => i.area_id === id)
  const pending = all.filter((i) => !i.done).sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'))
  const done = all.filter((i) => i.done)
  const pct = all.length ? Math.round((done.length / all.length) * 100) : 0

  return (
    <div className="book-open-in pt-2 md:pt-4">
      <a href="#/areas" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="left" className="h-4 w-4" />Volver al librero</a>

      <div className="open-book mt-4 grid overflow-hidden rounded-[6px_14px_14px_6px] border border-line lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        style={{ ['--book' as string]: area.color }}>
        {/* Página izquierda: portadilla */}
        <section className="page page-left relative flex flex-col p-6 md:p-10">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1.5" style={{ background: area.color }} />
          <p className="eyebrow">Libro</p>
          <label htmlFor="area-name" className="sr-only">Nombre del área</label>
          <input id="area-name" defaultValue={area.name} key={area.id}
            onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== area.name) updateArea(area.id, { name: v }) }}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
            className="mt-2 w-full bg-transparent font-display text-[2.2rem] font-medium leading-tight outline-none md:text-[2.8rem]" />
          <div aria-hidden className="mt-4 flex items-center gap-2 text-[#b8893b]"><span className="h-px w-10 bg-current" /><span className="text-xs">✦</span><span className="h-px w-10 bg-current" /></div>

          <div className="mt-8 flex items-end gap-4">
            <p className="font-display text-6xl font-medium tabular-nums leading-none">{pct}<span className="text-2xl text-muted">%</span></p>
            <p className="pb-1 text-sm text-muted">{done.length} de {all.length}<br />capítulos hechos</p>
          </div>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-surface" role="progressbar" aria-label="Avance del área" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full origin-left rounded-full transition-transform duration-700 ease-out-soft" style={{ background: area.color, transform: `scaleX(${pct / 100})` }} />
          </div>

          <div className="mt-8">
            <p className="eyebrow mb-2">Color de la tapa</p>
            <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Color del área">
              {AREA_COLORS.map((c) => (
                <button key={c.value} role="radio" aria-checked={area.color === c.value} aria-label={c.name} title={c.name}
                  onClick={() => updateArea(area.id, { color: c.value })}
                  className={`h-7 w-7 rounded-full transition-transform hover:scale-110 ${area.color === c.value ? 'ring-2 ring-ink ring-offset-2 ring-offset-panel' : ''}`}
                  style={{ background: c.value }} />
              ))}
            </div>
          </div>
          <div className="mt-auto flex items-end justify-between pt-10">
            <button onClick={() => removeArea(area)} className={`${btn.ghost} -ml-3 hover:text-accent-ink`}><Icon name="trash" className="h-4 w-4" />Quitar libro</button>
            <Kit mood={pending.length === 0 && all.length ? 'happy' : 'calm'} size={64} />
          </div>
        </section>

        {/* Página derecha: actividades */}
        <section className="page page-right relative p-3 md:p-6">
          <form className="p-2" onSubmit={async (e) => {
            e.preventDefault(); const t = title.trim(); if (!t) return
            await saveItem({ title: t, kind: 'task', area_id: area.id, due_date: null, due_time: null, priority: 1, notes: null }); setTitle('')
          }}>
            <label htmlFor="area-add" className="sr-only">Escribir en {area.name}</label>
            <div className="flex items-center gap-2">
              <input id="area-add" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Escribe una nueva página…"
                className="h-11 w-full border-b border-line bg-transparent px-1 font-display text-lg outline-none transition-colors placeholder:text-muted/70 focus:border-ink" />
              <button type="button" onClick={() => openEditor({ defaults: { area_id: area.id, title } })} className={btn.icon} aria-label="Más opciones" title="Fecha, tipo y más"><Icon name="more" /></button>
            </div>
          </form>
          {pending.length === 0 ? (
            <Empty kit={<Kit mood={all.length ? 'happy' : 'calm'} size={64} />} title={all.length ? 'Fin del capítulo' : 'Páginas en blanco'}
              body={all.length ? 'Todo hecho en este libro.' : 'Escribe tareas, entregas o eventos de esta área.'} />
          ) : (
            <ul className="stagger mt-1">{pending.map((i) => <ItemRow key={i.id} item={i} showArea={false} />)}</ul>
          )}
          {done.length > 0 && (
            <div className="mt-3 border-t border-line px-1 pt-2">
              <button onClick={() => setShowDone(!showDone)} aria-expanded={showDone} className={btn.ghost}>
                <Icon name="down" className={`h-4 w-4 transition-transform ${showDone ? '' : '-rotate-90'}`} />Páginas leídas ({done.length})
              </button>
              <div className={`expand ${showDone ? 'is-open' : ''}`} inert={!showDone}><div><ul>{done.map((i) => <ItemRow key={i.id} item={i} showArea={false} />)}</ul></div></div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
