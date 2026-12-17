import { useState } from 'react'
import { useStore } from '../lib/storeContext'
import { KINDS, KIND_ORDER, PRIORITY_LABEL, type ItemInput, type Kind, type Priority } from '../lib/types'
import { Modal, Segmented, KindDot } from './ui'
import { btn, field } from '../lib/styles'
import { Icon } from './Icon'

/** Crear / editar cualquier actividad */
export function ItemEditor() {
  const { editor, openEditor } = useStore()
  const close = () => openEditor(null)
  return (
    <Modal open={!!editor} onClose={close} label={editor?.item ? 'Editar actividad' : 'Nueva actividad'}>
      {editor && <EditorForm key={editor.item?.id ?? 'new'} onClose={close} />}
    </Modal>
  )
}

function EditorForm({ onClose }: { onClose: () => void }) {
  const { editor, areas, saveItem, removeItem, toggleItem } = useStore()
  const item = editor?.item
  const d = editor?.defaults ?? {}
  const [title, setTitle] = useState(item?.title ?? d.title ?? '')
  const [kind, setKind] = useState<Kind>(item?.kind ?? d.kind ?? 'task')
  const [areaId, setAreaId] = useState(item?.area_id ?? d.area_id ?? areas[0]?.id ?? '')
  const [date, setDate] = useState(item?.due_date ?? d.due_date ?? '')
  const [time, setTime] = useState(item?.due_time ?? d.due_time ?? '')
  const [priority, setPriority] = useState<Priority>(item?.priority ?? d.priority ?? 1)
  const [notes, setNotes] = useState(item?.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [titleError, setTitleError] = useState<string | null>(null)
  const checkTitle = (v: string) => (!v.trim() ? 'Escribe qué hay que hacer.' : v.trim().length < 2 ? 'Usa al menos 2 letras.' : null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const err = checkTitle(title)
    setTitleError(err)
    if (err) { document.getElementById('ed-title')?.focus(); return }
    setSaving(true)
    const input: ItemInput = {
      title: title.trim(), kind, area_id: areaId || null, due_date: date || null, due_time: time || null,
      priority, notes: notes.trim() || null,
    }
    await saveItem(input, item?.id)
    setSaving(false)
    onClose()
  }

  return (
    <form onSubmit={submit}>
      <header className="flex items-center justify-between px-5 pt-4 sm:px-7 sm:pt-5">
        <span className="eyebrow">{item ? 'Ficha de la actividad' : 'Nueva actividad'}</span>
        <div className="flex items-center gap-1">
          {item && (
            <button type="button" onClick={() => { toggleItem(item); onClose() }} className={btn.ghost}>
              <Icon name="check" className="h-4 w-4" />{item.done ? 'Marcar como pendiente' : 'Marcar como hecha'}
            </button>
          )}
          <button type="button" onClick={onClose} className={btn.icon} aria-label="Cerrar"><Icon name="x" /></button>
        </div>
      </header>

      <div className="space-y-5 px-5 pb-6 pt-3 sm:px-7">
        <div>
          <label htmlFor="ed-title" className="mb-2 block font-semibold">¿Qué hay que hacer?</label>
          <input id="ed-title" autoFocus value={title} maxLength={200} placeholder="Por ejemplo: Leer capítulo 3 de Historia"
            onChange={(e) => { setTitle(e.target.value); if (titleError) setTitleError(checkTitle(e.target.value)) }}
            onBlur={(e) => title && setTitleError(checkTitle(e.target.value))}
            aria-invalid={!!titleError} aria-describedby={titleError ? 'ed-title-error' : undefined} className="field font-semibold" />
          {titleError && <p id="ed-title-error" role="alert" className="mt-2 text-[15px] font-medium text-accent-ink">{titleError}</p>}
        </div>

        <div className="overflow-x-auto">
          <Segmented label="Tipo" value={kind} onChange={setKind}
            options={KIND_ORDER.map((k) => ({ value: k, label: KINDS[k].label }))} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Área" id="ed-area" className="col-span-2 sm:col-span-1">
            <select id="ed-area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className={field}>
              <option value="">Sin área</option>
              {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </Field>
          <Field label="Prioridad" id="ed-prio" className="col-span-2 sm:col-span-1">
            <Segmented label="Prioridad" size="sm" value={String(priority) as '0' | '1' | '2'} onChange={(v) => setPriority(Number(v) as Priority)}
              options={PRIORITY_LABEL.map((l, i) => ({ value: String(i) as '0' | '1' | '2', label: l }))} />
          </Field>
          <Field label={kind === 'deadline' ? 'Fecha de entrega' : 'Fecha'} id="ed-date">
            <input id="ed-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
          </Field>
          <Field label="Hora (opcional)" id="ed-time">
            <input id="ed-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={field} />
          </Field>
        </div>

        <Field label="Notas" id="ed-notes">
          <textarea id="ed-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Detalles, enlaces o páginas"
            className={`${field} resize-none leading-relaxed`} />
        </Field>
      </div>

      <div className="perf mx-5 sm:mx-7" aria-hidden />
      <footer className="flex flex-wrap items-center gap-2 px-5 py-4 sm:px-7">
        {item && (
          <button type="button" onClick={() => { removeItem(item); onClose() }} className={`${btn.ghost} hover:text-accent-ink`}>
            <Icon name="trash" className="h-4 w-4" />Borrar actividad
          </button>
        )}
        <span className="ml-auto hidden items-center gap-2 text-[13px] text-muted md:flex"><KindDot kind={kind} />{KINDS[kind].label}</span>
        <button type="button" onClick={onClose} className={`${btn.ghost} max-md:ml-auto md:ml-2`}>Cancelar</button>
        <button disabled={saving} className={btn.primary}>{saving ? 'Guardando…' : item ? 'Guardar cambios' : 'Agregar actividad'}</button>
      </footer>
    </form>
  )
}

function Field({ label, id, children, className = '' }: { label: string; id: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <label htmlFor={id} className="block text-[15px] font-semibold">{label}</label>
      {children}
    </div>
  )
}
