// Almacenamiento temporal en el navegador (mientras el login está desactivado).
// Misma interfaz que data.supabase.ts.
import type { Area, Task } from './supabase'

const KEY = 'taskit-data-v1'
type DB = { areas: Area[]; tasks: Task[] }

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as DB
  } catch { /* datos dañados: empezamos de cero */ }
  return { areas: [], tasks: [] }
}
function save(db: DB) { localStorage.setItem(KEY, JSON.stringify(db)) }
const id = () => crypto.randomUUID()
const now = () => new Date().toISOString()

export async function listAreas(): Promise<Area[]> {
  return load().areas.sort((a, b) => a.position - b.position)
}

export async function createArea(name: string, color: string, position: number): Promise<Area> {
  const db = load()
  const area: Area = { id: id(), name, color, position, created_at: now() }
  db.areas.push(area)
  save(db)
  return area
}

export async function renameArea(areaId: string, name: string) {
  const db = load()
  db.areas = db.areas.map((a) => (a.id === areaId ? { ...a, name } : a))
  save(db)
}

export async function deleteArea(areaId: string) {
  const db = load()
  db.areas = db.areas.filter((a) => a.id !== areaId)
  db.tasks = db.tasks.filter((t) => t.area_id !== areaId)
  save(db)
}

const byDefault = (a: Task, b: Task) =>
  Number(a.done) - Number(b.done) ||
  (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999') ||
  a.created_at.localeCompare(b.created_at)

export async function listTasks(areaId: string): Promise<Task[]> {
  return load().tasks.filter((t) => t.area_id === areaId).sort(byDefault)
}

export async function listAllTasks(): Promise<Task[]> {
  return load().tasks
}

export async function createTask(input: { area_id: string; title: string; due_date: string | null; priority: Task['priority'] }): Promise<Task> {
  const db = load()
  const task: Task = { id: id(), notes: null, done: false, done_at: null, created_at: now(), ...input }
  db.tasks.push(task)
  save(db)
  return task
}

export async function setTaskDone(taskId: string, done: boolean) {
  const db = load()
  db.tasks = db.tasks.map((t) => (t.id === taskId ? { ...t, done, done_at: done ? now() : null } : t))
  save(db)
}

export async function deleteTask(taskId: string) {
  const db = load()
  db.tasks = db.tasks.filter((t) => t.id !== taskId)
  save(db)
}

export async function listTasksBetween(from: string, to: string): Promise<Task[]> {
  return load().tasks.filter((t) => t.due_date && t.due_date >= from && t.due_date <= to)
}
