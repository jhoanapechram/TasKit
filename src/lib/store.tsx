import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Ctx, type Store, type Toast, type EditorState, type ConfirmState, type Mood } from './storeContext'
import { backend } from './backend'
import type { Area, Item, ItemInput } from './types'
import { AREA_COLORS, toneOf } from './types'
import { playAllDone, playComplete, playConfirm, playDelete, playUncheck } from './sound'
import { todayIso } from './dates'


const LAST_DONE = 'taskit-last-done'
const LAST_CHANGE = 'taskit-last-change'

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [areas, setAreas] = useState<Area[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [editor, openEditor] = useState<EditorState>(null)
  const [confirm, askConfirm] = useState<ConfirmState>(null)
  const [celebrating, setCelebrating] = useState(false)
  const [lastCompleted, setLastCompleted] = useState<string | null>(null)
  const [clock, setClock] = useState(() => Date.now())
  const toastId = useRef(0)

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast = useCallback((text: string, action?: Toast['action']) => {
    const id = ++toastId.current
    setToasts((t) => [...t.slice(-2), { id, text, action }])
    setTimeout(() => dismissToast(id), action ? 5000 : 3200)
  }, [dismissToast])
  const fail = useCallback((e: unknown) => toast(`No se pudo guardar: ${e instanceof Error ? e.message : String(e)}`), [toast])
  const touch = () => { localStorage.setItem(LAST_CHANGE, String(Date.now())); setClock(Date.now()) }

  useEffect(() => {
    backend.load()
      .then(({ areas, items }) => { setAreas(areas.map((a) => ({ ...a, color: toneOf(a.color) })).sort((a, b) => a.position - b.position)); setItems(items) })
      .catch(fail)
      .finally(() => setLoading(false))
    const t = setInterval(() => setClock(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [fail])

  const addArea = async (name: string) => {
    try {
      const a = await backend.createArea({ name, color: AREA_COLORS[areas.length % AREA_COLORS.length].value, position: areas.length })
      setAreas((x) => [...x, a]); touch(); playConfirm(); return a
    } catch (e) { fail(e) }
  }
  const updateArea = async (id: string, patch: Partial<Area>) => {
    setAreas((x) => x.map((a) => (a.id === id ? { ...a, ...patch } : a)))
    try { await backend.updateArea(id, patch) } catch (e) { fail(e) }
  }
  const removeArea = (a: Area) => {
    const n = items.filter((i) => i.area_id === a.id).length
    askConfirm({
      title: `¿Borrar “${a.name}”?`,
      body: n ? `También se borrarán sus ${n} actividades. Esto no se puede deshacer.` : 'Esto no se puede deshacer.',
      confirm: 'Borrar área',
      run: async () => {
        try {
          await backend.deleteArea(a.id)
          setAreas((x) => x.filter((y) => y.id !== a.id)); setItems((x) => x.filter((i) => i.area_id !== a.id))
          playDelete(); toast('Área borrada')
        } catch (e) { fail(e) }
      },
    })
  }

  const saveItem = async (input: ItemInput, id?: string) => {
    try {
      if (id) {
        await backend.updateItem(id, input)
        setItems((x) => x.map((i) => (i.id === id ? { ...i, ...input } : i)))
        toast('Cambios guardados')
      } else {
        const it = await backend.createItem(input)
        setItems((x) => [...x, it])
        toast(`${input.title} · creada`)
      }
      touch(); playConfirm()
    } catch (e) { fail(e) }
  }

  const toggleItem = async (item: Item) => {
    const done = !item.done
    const patch = { done, done_at: done ? new Date().toISOString() : null }
    const next = items.map((i) => (i.id === item.id ? { ...i, ...patch } : i))
    setItems(next)
    if (done) {
      localStorage.setItem(LAST_DONE, String(Date.now()))
      setLastCompleted(item.id)
      setCelebrating(true)
      setTimeout(() => setCelebrating(false), 2400)
      const group = item.area_id ? next.filter((i) => i.area_id === item.area_id) : next.filter((i) => i.due_date === todayIso())
      if (group.length > 1 && group.every((i) => i.done)) playAllDone(); else playComplete()
    } else playUncheck()
    touch()
    try { await backend.updateItem(item.id, patch) } catch (e) { setItems(items); fail(e) }
  }

  const removeItem = (item: Item) => {
    setItems((x) => x.filter((i) => i.id !== item.id))
    playDelete()
    let undone = false
    toast('Actividad borrada', { label: 'Deshacer', run: () => { undone = true; setItems((x) => [...x, item]) } })
    setTimeout(() => { if (!undone) backend.deleteItem(item.id).catch(fail) }, 5200)
  }

  const mood = useMemo<Mood>(() => {
    if (celebrating) return 'celebrate'
    const pending = items.filter((i) => !i.done)
    const t = clock
    if (items.length && !pending.length) return 'happy'
    if (t - Number(localStorage.getItem(LAST_DONE) ?? 0) < 3 * 3600e3) return 'happy'
    if (pending.length && t - Number(localStorage.getItem(LAST_CHANGE) ?? 0) > 12 * 3600e3) return 'sad'
    return 'calm'
  }, [celebrating, items, clock])

  const value: Store = {
    loading, areas, items, toasts, editor, confirm, mood, lastCompleted,
    openEditor, askConfirm, toast, dismissToast, addArea, updateArea, removeArea, saveItem, toggleItem, removeItem,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
