// Archivero: cada área es una carpeta. Al tocar una, sale del archivero, gira de frente y se abre.
import { useLayoutEffect, useRef, useState } from 'react'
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
import { FolderCard, FolderFront, BinderClip } from '../components/Folder'
import { folderPaper, code } from '../lib/folder'
import { reduced } from '../lib/sparkle'

export function AreasView() {
  const { areas, items, addArea } = useStore()
  const [opening, setOpening] = useState<{ area: Area; index: number; rect: DOMRect } | null>(null)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const today = todayIso()

  const folders = areas.map((a, index) => {
    const all = items.filter((x) => x.area_id === a.id)
    const done = all.filter((x) => x.done).length
    return { area: a, index, all: all.length, done, pending: all.length - done, pct: all.length ? Math.round((done / all.length) * 100) : 0 }
  })

  function open(area: Area, index: number, el: HTMLElement) {
    if (reduced()) { navigate({ name: 'area', id: area.id }, false); return }
    setOpening({ area, index, rect: el.getBoundingClientRect() })
  }

  return (
    <div className="pt-2 md:pt-4">
      <p className="max-w-lg text-muted">Tu archivero. Cada carpeta es un área: una materia, un proyecto o algo personal. Toca una para abrirla.</p>

      <div className="-mx-4 mt-6 overflow-x-auto [contain:paint] px-4 pb-6 pt-8 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="cabinet flex items-end pr-20">
          {folders.map((f) => (
            <a key={f.area.id} href={href({ name: 'area', id: f.area.id })}
              onClick={(e) => { e.preventDefault(); open(f.area, f.index, e.currentTarget) }}
              aria-label={`Abrir ${f.area.name}: ${f.pending} pendientes, ${f.pct} % hecho`}
              className={`folder block rounded-md ${opening?.area.id === f.area.id ? 'invisible' : ''}`}
              style={{ animationDelay: `${f.index * 60}ms`, zIndex: f.index + 1 }}>
              <FolderCard area={f.area} index={f.index} pct={f.pct} pending={f.pending} />
            </a>
          ))}
          <div className="folder !mr-0 !transform-none" style={{ animationDelay: `${folders.length * 60}ms`, zIndex: folders.length + 1 }}>
            {adding ? (
              <form className="flex h-full w-[220px] flex-col justify-end pb-2" onSubmit={async (e) => { e.preventDefault(); const v = name.trim(); if (!v) return; await addArea(v); setName(''); setAdding(false) }}>
                <label htmlFor="new-folder" className="font-semibold">Nombre de la carpeta</label>
                <input id="new-folder" autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => !name && setAdding(false)}
                  placeholder="Por ejemplo: Cálculo II" className={`${field} mt-2`} />
              </form>
            ) : (
              <button onClick={() => setAdding(true)} aria-label="Agregar carpeta"
                className="folder-shape flex h-full w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-line-strong bg-panel/40 text-[15px] font-semibold text-muted transition-colors hover:bg-panel/70 hover:text-ink">
                <Icon name="plus" />Agregar carpeta
              </button>
            )}
          </div>
        </div>
      </div>

      {areas.length === 0 && <p className="mt-2 text-muted">Aún no tienes carpetas. Agrega la primera para empezar.</p>}

      {/* Lista accesible y resumen */}
      <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-2 text-[15px] sm:grid-cols-2 lg:grid-cols-3">
        {folders.map((f) => {
          const next = items.filter((x) => x.area_id === f.area.id && !x.done && x.due_date && x.due_date >= today).sort((x, y) => x.due_date!.localeCompare(y.due_date!))[0]
          return (
            <li key={f.area.id}>
              <a href={href({ name: 'area', id: f.area.id })} className="flex min-h-11 items-center gap-3 border-b-2 border-dashed border-line py-2.5 hover:text-title">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: f.area.color }} />
                <span className="max-w-[55%] shrink-0 truncate font-semibold">{f.area.name}</span>
                <span className="min-w-0 flex-1 truncate text-right text-[13px] text-muted">{next ? `Sigue: ${next.title}, ${relative(next.due_date!)}` : `${f.pct} % hecho`}</span>
              </a>
            </li>
          )
        })}
      </ul>

      {opening && <OpeningFolder area={opening.area} index={opening.index} from={opening.rect} />}
    </div>
  )
}

/** Animación: la carpeta sale del archivero, gira de frente al centro y se abre */
function OpeningFolder({ area, index, from }: { area: Area; index: number; from: DOMRect }) {
  const folder = useRef<HTMLDivElement>(null)
  const flap = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const W = Math.min(320, innerWidth * 0.7), H = W * 1.3
    const tx = innerWidth / 2 - W / 2, ty = innerHeight / 2 - H / 2
    const f = folder.current!, c = flap.current!, v = veil.current!
    Object.assign(f.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` })
    const ease = 'cubic-bezier(.22,1,.36,1)'
    let cancelled = false
    ;(async () => {
      playBookPull()
      v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, fill: 'forwards' })
      await f.animate([{ transform: 'rotateY(28deg)' }, { transform: 'rotateY(20deg) translateY(-60px)' }], { duration: 280, easing: ease, fill: 'forwards' }).finished
      if (cancelled) return
      await f.animate([
        { left: `${from.left}px`, top: `${from.top - 60}px`, width: `${from.width}px`, height: `${from.height}px`, transform: 'rotateY(20deg) rotate(-2deg)' },
        { left: `${tx}px`, top: `${ty}px`, width: `${W}px`, height: `${H}px`, transform: 'rotateY(0deg) rotate(0)' },
      ], { duration: 640, easing: ease, fill: 'forwards' }).finished
      if (cancelled) return
      playBookOpen()
      await c.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-170deg)' }], { duration: 720, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }).finished
      if (cancelled) return
      await f.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 340, easing: 'ease-in', fill: 'forwards' }).finished
      if (!cancelled) navigate({ name: 'area', id: area.id }, false)
    })()
    return () => { cancelled = true }
  }, [area.id, from])

  return (
    <div className="fixed inset-0 z-50" aria-live="polite">
      <span className="sr-only">Abriendo {area.name}</span>
      <div ref={veil} className="absolute inset-0 bg-paper/85 opacity-0" />
      <div className="absolute inset-0 [perspective:1600px]">
        <div ref={folder} className="absolute [transform-style:preserve-3d]">
          {/* Interior: hojas con clip */}
          <div className="folder-shape absolute inset-0" style={{ background: folderPaper(area.color, 30) }}>
            <div className="dossier-sheet absolute inset-x-5 bottom-5 top-12 rotate-[-1.5deg] rounded-sm p-5">
              <p className="text-[12px] font-semibold">{code(index)}</p>
              <p className="mt-1 font-display text-xl font-extrabold leading-tight">{area.name}</p>
              <span className="mt-4 block space-y-3">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="block h-px bg-[#e8dcd6]" />)}</span>
            </div>
            <BinderClip className="absolute left-1/2 top-6 h-12 w-10 -translate-x-1/2" />
          </div>
          {/* Portada que se abre */}
          <div ref={flap} className="absolute inset-0 origin-left [transform-style:preserve-3d]">
            <FolderFront area={area} index={index} />
            <div className="folder-shape absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: folderPaper(area.color, 35) }} />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Área abierta: expediente con hojas, clip, cinta y nota adhesiva */
export function AreaDetail({ id }: { id: string }) {
  const { areas, items, updateArea, removeArea, saveItem, openEditor } = useStore()
  const area = areas.find((a) => a.id === id)
  const [title, setTitle] = useState('')
  const [showDone, setShowDone] = useState(false)
  if (!area) return <Empty kit={<Kit mood="sad" size={72} />} title="Esta carpeta ya no está en el archivero" action={<a href="#/areas" className={btn.outline}>Ver el archivero</a>} />

  const index = areas.indexOf(area)
  const all = items.filter((i) => i.area_id === id)
  const pending = all.filter((i) => !i.done).sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'))
  const done = all.filter((i) => i.done)
  const pct = all.length ? Math.round((done.length / all.length) * 100) : 0

  return (
    <div className="dossier-in pt-2 md:pt-4">
      <a href="#/areas" className={`${btn.ghost} -ml-3`}><Icon name="left" className="h-4 w-4" />Volver al archivero</a>

      <div className="relative mt-8">
        {/* Pestaña de la carpeta */}
        <span className="absolute -top-7 left-8 rounded-t-xl px-5 pb-2 pt-1.5 text-[12px] font-bold text-[#2b1f28]/75" style={{ background: folderPaper(area.color, 45) }}>{code(index)}</span>
        <div className="dossier grid grid-cols-[minmax(0,1fr)] gap-5 rounded-[14px] p-4 shadow-2 md:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-7"
          style={{ ['--folder' as string]: area.color }}>

          {/* Hoja izquierda: ficha del área con clip */}
          <section className="dossier-sheet relative flex flex-col rounded-sm p-6 pt-10 md:p-8 md:pt-12 lg:rotate-[-1deg]">
            <BinderClip className="absolute -top-5 left-8 h-14 w-12" />
            <p className="text-[13px] font-semibold text-[#5e3c48]">Expediente</p>
            <label htmlFor="area-name" className="sr-only">Nombre del área</label>
            <input id="area-name" defaultValue={area.name} key={area.id}
              onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== area.name) updateArea(area.id, { name: v }) }}
              onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
              className="mt-2 w-full bg-transparent font-display text-[2.2rem] font-extrabold leading-[1] text-[#2b1f28] outline-none md:text-[2.6rem]" />
            <div aria-hidden className="mt-5 border-t-2 border-dashed border-[#2b1f28]/25" />

            <div className="mt-7 flex items-end gap-4">
              <p className="font-display text-6xl font-extrabold tabular-nums leading-none">{pct}<span className="text-2xl text-[#5e3c48]">%</span></p>
              <p className="pb-1 text-[15px] text-[#5e3c48]">{done.length} de {all.length}<br />actividades hechas</p>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#2b1f28]/12" role="progressbar" aria-label="Avance del área" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full origin-left rounded-full transition-transform duration-700 ease-out-soft" style={{ background: area.color, transform: `scaleX(${pct / 100})` }} />
            </div>

            <div className="mt-7">
              <p className="mb-2 text-[15px] font-semibold">Color de la carpeta</p>
              <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Color de la carpeta">
                {AREA_COLORS.map((c) => (
                  <button key={c.value} role="radio" aria-checked={area.color === c.value} aria-label={c.name} title={c.name}
                    onClick={() => updateArea(area.id, { color: c.value })}
                    className={`h-10 w-10 rounded-md ${area.color === c.value ? 'ring-2 ring-[#2b1f28] ring-offset-2 ring-offset-[#fffdf8]' : ''}`}
                    style={{ background: c.value }} />
                ))}
              </div>
            </div>
            <div className="mt-auto flex items-end justify-between pt-8">
              <button onClick={() => removeArea(area)} className="btn btn--ghost -ml-3 !text-[#5e3c48] hover:!text-[#b02a4f]"><Icon name="trash" className="h-4 w-4" />Quitar esta carpeta</button>
              <div className="rotate-3 rounded-sm bg-white p-1.5 shadow-1 [--ink:#2b1f28] [--kit-fill:#fff]"><Kit mood={pending.length === 0 && all.length ? 'happy' : 'calm'} size={60} /></div>
            </div>
          </section>

          {/* Hoja derecha: actividades en hoja rayada con cinta */}
          <section className="dossier-sheet dossier-right dossier-lined relative rounded-sm p-4 pt-8 md:p-6 md:pt-10 lg:rotate-[.6deg] [--ink:#2b1f28] [--muted:#5e3c48] [--surface:#f6eee9] [--panel:#fffdf8] [--title:#2b1f28]">
            <span aria-hidden className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg]" />
            <form className="sticky-note -rotate-1 rounded-sm p-4" onSubmit={async (e) => {
              e.preventDefault(); const t = title.trim(); if (!t) return
              await saveItem({ title: t, kind: 'task', area_id: area.id, due_date: null, due_time: null, priority: 1, notes: null }); setTitle('')
            }}>
              <label htmlFor="area-add" className="mb-2 block font-semibold">Agrega una actividad a esta carpeta</label>
              <div className="flex items-center gap-2">
                <input id="area-add" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Por ejemplo: Resumen del tema 4"
                  className="field !border-[#c9a94a] !bg-white/70" />
                <button type="button" onClick={() => openEditor({ defaults: { area_id: area.id, title } })} className={btn.icon} aria-label="Agregar con fecha, tipo y más opciones" title="Fecha, tipo y más"><Icon name="more" /></button>
              </div>
            </form>
            {pending.length === 0 ? (
              <Empty kit={<Kit mood={all.length ? 'happy' : 'calm'} size={64} />} title={all.length ? 'Carpeta al día' : 'Carpeta vacía'}
                body={all.length ? 'Todo hecho en esta carpeta.' : 'Agrega tareas, entregas o eventos de esta área.'} />
            ) : (
              <ul className="mt-3">{pending.map((i) => <ItemRow key={i.id} item={i} showArea={false} />)}</ul>
            )}
            {done.length > 0 && (
              <div className="mt-3 border-t-2 border-dashed border-[#e8dcd6] px-1 pt-2">
                <button onClick={() => setShowDone(!showDone)} aria-expanded={showDone} className={btn.ghost}>
                  <Icon name="down" className={`h-4 w-4 transition-transform ${showDone ? '' : '-rotate-90'}`} />Hechas ({done.length})
                </button>
                <div className={`expand ${showDone ? 'is-open' : ''}`} inert={!showDone}><div><ul>{done.map((i) => <ItemRow key={i.id} item={i} showArea={false} />)}</ul></div></div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
