import { useEffect, useState } from 'react'
import type { Area, Task } from '../lib/supabase'
import * as db from '../lib/data'

const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function Calendar({ areas, refreshKey }: { areas: Area[]; refreshKey: number }) {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [tasks, setTasks] = useState<Task[]>([])
  const [selected, setSelected] = useState(() => iso(new Date()))

  useEffect(() => {
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 0)
    db.listTasksBetween(iso(month), iso(end)).then(setTasks).catch(() => setTasks([]))
  }, [month, refreshKey])

  const color = (id: string) => areas.find((a) => a.id === id)?.color ?? '#999'
  const offset = (month.getDay() + 6) % 7 // lunes primero
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const [today] = useState(() => iso(new Date()))
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const dayTasks = tasks.filter((t) => t.due_date === selected)

  return (
    <div className="w-72 space-y-3">
      <div className="flex items-center justify-between">
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          className="px-2 text-neutral-400 hover:text-current" aria-label="Mes anterior">‹</button>
        <span className="font-medium capitalize">
          {month.toLocaleDateString('es', { month: 'long', year: 'numeric' })}
        </span>
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          className="px-2 text-neutral-400 hover:text-current" aria-label="Mes siguiente">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {DAYS.map((d) => <span key={d} className="text-xs text-neutral-400">{d}</span>)}
        {cells.map((n, i) => {
          if (!n) return <span key={`e${i}`} />
          const key = iso(new Date(month.getFullYear(), month.getMonth(), n))
          const dots = tasks.filter((t) => t.due_date === key && !t.done).slice(0, 3)
          return (
            <button key={key} onClick={() => setSelected(key)}
              className={`flex flex-col items-center rounded-lg py-1 ${
                key === selected ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                  : key === today ? 'ring-1 ring-neutral-400' : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}>
              {n}
              <span className="flex h-1.5 gap-0.5">
                {dots.map((t) => <span key={t.id} className="h-1 w-1 rounded-full" style={{ background: color(t.area_id) }} />)}
              </span>
            </button>
          )
        })}
      </div>
      <ul className="space-y-1 text-sm">
        {dayTasks.length === 0 && <li className="text-neutral-400">Nada para este día.</li>}
        {dayTasks.map((t) => (
          <li key={t.id} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: color(t.area_id) }} />
            <span className={t.done ? 'line-through text-neutral-400' : ''}>{t.title}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
