import { supabase, type Area, type Task } from './supabase'

export async function listAreas(): Promise<Area[]> {
  const { data, error } = await supabase.from('areas').select('*').order('position').order('created_at')
  if (error) throw error
  return data as Area[]
}

export async function createArea(name: string, color: string, position: number): Promise<Area> {
  const { data, error } = await supabase.from('areas').insert({ name, color, position }).select().single()
  if (error) throw error
  return data as Area
}

export async function renameArea(id: string, name: string) {
  const { error } = await supabase.from('areas').update({ name }).eq('id', id)
  if (error) throw error
}

export async function deleteArea(id: string) {
  const { error } = await supabase.from('areas').delete().eq('id', id)
  if (error) throw error
}

export async function listTasks(areaId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('area_id', areaId)
    .order('done')
    .order('due_date', { ascending: true, nullsFirst: false })
    .order('created_at')
  if (error) throw error
  return data as Task[]
}

export async function createTask(input: {
  area_id: string
  title: string
  due_date: string | null
  priority: Task['priority']
}): Promise<Task> {
  const { data, error } = await supabase.from('tasks').insert(input).select().single()
  if (error) throw error
  return data as Task
}

export async function setTaskDone(id: string, done: boolean) {
  const { error } = await supabase
    .from('tasks')
    .update({ done, done_at: done ? new Date().toISOString() : null })
    .eq('id', id)
  if (error) throw error
}

export async function deleteTask(id: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

export async function listTasksBetween(from: string, to: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .gte('due_date', from)
    .lte('due_date', to)
    .order('due_date')
  if (error) throw error
  return data as Task[]
}

export async function listAllTasks(): Promise<Task[]> {
  const { data, error } = await supabase.from('tasks').select('*')
  if (error) throw error
  return data as Task[]
}
