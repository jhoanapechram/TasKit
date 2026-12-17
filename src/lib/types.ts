export type Kind = 'task' | 'deadline' | 'event' | 'reminder'
export type Priority = 0 | 1 | 2

export type Area = {
  id: string
  name: string
  color: string
  position: number
  created_at: string
}

/** Cualquier actividad: tarea, entrega, evento o recordatorio */
export type Item = {
  id: string
  area_id: string | null
  kind: Kind
  title: string
  notes: string | null
  due_date: string | null // AAAA-MM-DD
  due_time: string | null // HH:MM
  priority: Priority
  done: boolean
  done_at: string | null
  created_at: string
}

export type ItemInput = Omit<Item, 'id' | 'done' | 'done_at' | 'created_at'>

export const KINDS: Record<Kind, { label: string; plural: string; color: string }> = {
  task: { label: 'Tarea', plural: 'Tareas', color: 'var(--k-task)' },
  deadline: { label: 'Entrega', plural: 'Entregas', color: 'var(--k-deadline)' },
  event: { label: 'Evento', plural: 'Eventos', color: 'var(--k-event)' },
  reminder: { label: 'Recordatorio', plural: 'Recordatorios', color: 'var(--k-reminder)' },
}
export const KIND_ORDER: Kind[] = ['task', 'deadline', 'event', 'reminder']
export const PRIORITY_LABEL = ['Baja', 'Media', 'Alta'] as const

/** Colores tradicionales japoneses para las áreas */
// Tonos de archivo (carpetas de la foto de referencia)
export const AREA_COLORS = [
  { name: 'Tabaco', value: '#a8825a' },
  { name: 'Pizarra', value: '#6f7d92' },
  { name: 'Oliva', value: '#8a8a6a' },
  { name: 'Arcilla', value: '#b0705a' },
  { name: 'Bosque', value: '#4d5a44' },
  { name: 'Carbón', value: '#3a3936' },
  { name: 'Hueso', value: '#cfc4ad' },
]
/** Colores de versiones anteriores: se traducen al tono de archivo equivalente */
const LEGACY = ['#c4472d', '#3a64a0', '#b8893b', '#7a5fae', '#5f8c3e', '#cc6f7c', '#3b8fb0']
const LEGACY_TO = ['#b0705a', '#6f7d92', '#a8825a', '#3a3936', '#4d5a44', '#cfc4ad', '#8a8a6a']
export const toneOf = (c: string) => { const i = LEGACY.indexOf(c.toLowerCase()); return i < 0 ? c : LEGACY_TO[i] }
