import { createClient } from '@supabase/supabase-js'
export type { Area, Item } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseConfigured = Boolean(url && anonKey)
export const supabase = createClient(url ?? 'http://localhost', anonKey ?? 'missing')
