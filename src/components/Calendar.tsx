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
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          className="h-9 w-9 rounded-full text-muted transition-colors hover:bg-surface hover:text-ink" aria-label="Mes anterior">‹</button>
        <span className="font-display text-base font-medium first-letter:uppercase">
          {month.toLocaleDateString('es', { month: 'long', year: 'numeric' })}
        </span>
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          className="h-9 w-9 rounded-full text-muted transition-colors hover:bg-surface hover:text-ink" aria-label="Mes siguiente">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {DAYS.map((d) => <span key={d} className="pb-1 text-[11px] font-bold text-muted">{d}</span>)}
        {cells.map((n, i) => {
          if (!n) return <span key={`e${i}`} />
          const key = iso(new Date(month.getFullYear(), month.getMonth(), n))
          const dots = tasks.filter((t) => t.due_date === key && !t.done).slice(0, 3)
          return (
            <button key={key} onClick={() => setSelected(key)}
              aria-label={key} aria-pressed={key === selected}
              className={`flex h-10 flex-col items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors duration-200 ${
                key === selected ? 'bg-accent font-bold text-white'
                  : key === today ? 'font-bold text-accent ring-2 ring-accent/40 hover:bg-surface' : 'hover:bg-surface'
              }`}>
              {n}
              <span className="flex h-1.5 gap-0.5">
                {dots.map((t) => <span key={t.id} className="h-1 w-1 rounded-full" style={{ background: color(t.area_id) }} />)}
              </span>
            </button>
          )
        })}
      </div>
      <ul className="space-y-2 border-t border-line pt-4 text-sm">
        {dayTasks.length === 0 && <li className="text-muted">Nada para este día.</li>}
        {dayTasks.map((t) => (
          <li key={t.id} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: color(t.area_id) }} />
            <span className={t.done ? 'line-through text-muted' : ''}>{t.title}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
