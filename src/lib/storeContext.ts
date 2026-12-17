import { createContext, useContext } from 'react'
import type { Area, Item, ItemInput } from './types'

export type Toast = { id: number; text: string; action?: { label: string; run: () => void } }
export type EditorState = { item?: Item; defaults?: Partial<ItemInput> } | null
export type ConfirmState = { title: string; body: string; confirm: string; run: () => void } | null
export type Mood = 'calm' | 'happy' | 'sad' | 'celebrate'

export type Store = {
  loading: boolean
  areas: Area[]
  items: Item[]
  toasts: Toast[]
  editor: EditorState
  confirm: ConfirmState
  mood: Mood
  lastCompleted: string | null
  openEditor: (s: EditorState) => void
  askConfirm: (s: ConfirmState) => void
  toast: (text: string, action?: Toast['action']) => void
  dismissToast: (id: number) => void
  addArea: (name: string) => Promise<Area | undefined>
  updateArea: (id: string, patch: Partial<Area>) => Promise<void>
  removeArea: (a: Area) => void
  saveItem: (input: ItemInput, id?: string) => Promise<void>
  toggleItem: (item: Item) => Promise<void>
  removeItem: (item: Item) => void
}

export const Ctx = createContext<Store | null>(null)
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('StoreProvider falta'); return s }

