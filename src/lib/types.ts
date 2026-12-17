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
export const AREA_COLORS = [
  { name: 'Shu', value: '#c4472d' },
  { name: 'Ai', value: '#3a64a0' },
  { name: 'Kincha', value: '#b8893b' },
  { name: 'Fuji', value: '#7a5fae' },
  { name: 'Matcha', value: '#5f8c3e' },
  { name: 'Sakura', value: '#cc6f7c' },
  { name: 'Sora', value: '#3b8fb0' },
]
