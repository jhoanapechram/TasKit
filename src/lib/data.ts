// Elige dónde se guardan los datos.
// Por ahora: en el navegador (sin login). Para volver a Supabase con login,
// define VITE_STORAGE=supabase en las variables de Vercel.
import * as remote from './data.supabase'
import * as local from './data.local'

export const STORAGE: 'local' | 'supabase' = import.meta.env.VITE_STORAGE === 'supabase' ? 'supabase' : 'local'
const impl = STORAGE === 'supabase' ? remote : local

export const {
  listAreas, createArea, renameArea, deleteArea,
  listTasks, listAllTasks, createTask, setTaskDone, deleteTask, listTasksBetween,
} = impl
