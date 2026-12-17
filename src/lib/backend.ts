// Dónde se guardan los datos. Por ahora en el navegador (sin login).
// Con VITE_STORAGE=supabase se usa Supabase con login.
import { supabase } from './supabase'
import type { Area, Item, ItemInput } from './types'

export const STORAGE: 'local' | 'supabase' = import.meta.env.VITE_STORAGE === 'supabase' ? 'supabase' : 'local'

export interface Backend {
  load(): Promise<{ areas: Area[]; items: Item[] }>
  createArea(a: Pick<Area, 'name' | 'color' | 'position'>): Promise<Area>
  updateArea(id: string, patch: Partial<Area>): Promise<void>
  deleteArea(id: string): Promise<void>
  createItem(i: ItemInput): Promise<Item>
  updateItem(id: string, patch: Partial<Item>): Promise<void>
  deleteItem(id: string): Promise<void>
}

/* ---------- Navegador ---------- */
const KEY = 'taskit-data-v2'
type DB = { areas: Area[]; items: Item[] }

function read(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as DB
    // Migración desde la versión anterior (solo tareas)
    const old = localStorage.getItem('taskit-data-v1')
    if (old) {
      const v1 = JSON.parse(old) as { areas: Area[]; tasks: Omit<Item, 'kind' | 'due_time'>[] }
      return { areas: v1.areas, items: v1.tasks.map((t) => ({ ...t, kind: 'task', due_time: null })) }
    }
  } catch { /* datos dañados: empezamos de cero */ }
  return { areas: [], items: [] }
}
const write = (db: DB) => localStorage.setItem(KEY, JSON.stringify(db))
const uid = () => crypto.randomUUID()
const now = () => new Date().toISOString()

const local: Backend = {
  async load() { return read() },
  async createArea(a) {
    const db = read(); const area = { ...a, id: uid(), created_at: now() }
    db.areas.push(area); write(db); return area
  },
  async updateArea(id, patch) {
    const db = read(); db.areas = db.areas.map((a) => (a.id === id ? { ...a, ...patch } : a)); write(db)
  },
  async deleteArea(id) {
    const db = read()
    db.areas = db.areas.filter((a) => a.id !== id)
    db.items = db.items.filter((i) => i.area_id !== id)
    write(db)
  },
  async createItem(input) {
    const db = read(); const item: Item = { ...input, id: uid(), done: false, done_at: null, created_at: now() }
    db.items.push(item); write(db); return item
  },
  async updateItem(id, patch) {
    const db = read(); db.items = db.items.map((i) => (i.id === id ? { ...i, ...patch } : i)); write(db)
  },
  async deleteItem(id) {
    const db = read(); db.items = db.items.filter((i) => i.id !== id); write(db)
  },
}

/* ---------- Supabase ---------- */
const ok = <T,>({ data, error }: { data: T; error: unknown }) => { if (error) throw error; return data }

const remote: Backend = {
  async load() {
    const [a, i] = await Promise.all([
      supabase.from('areas').select('*').order('position'),
      supabase.from('tasks').select('*'),
    ])
    return { areas: ok(a) as Area[], items: ok(i) as Item[] }
  },
  async createArea(a) { return ok(await supabase.from('areas').insert(a).select().single()) as Area },
  async updateArea(id, patch) { ok(await supabase.from('areas').update(patch).eq('id', id)) },
  async deleteArea(id) { ok(await supabase.from('areas').delete().eq('id', id)) },
  async createItem(i) { return ok(await supabase.from('tasks').insert(i).select().single()) as Item },
  async updateItem(id, patch) { ok(await supabase.from('tasks').update(patch).eq('id', id)) },
  async deleteItem(id) { ok(await supabase.from('tasks').delete().eq('id', id)) },
}

export const backend: Backend = STORAGE === 'supabase' ? remote : local
