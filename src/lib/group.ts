import type { Item } from './types'

export function byDate(items: Item[]) {
  const m = new Map<string, Item[]>()
  for (const i of items) if (i.due_date) m.set(i.due_date, [...(m.get(i.due_date) ?? []), i])
  for (const list of m.values()) list.sort((a, b) => Number(a.done) - Number(b.done) || (a.due_time ?? '99').localeCompare(b.due_time ?? '99'))
  return m
}

