import { useRef, useState } from 'react'
import type { Task } from '../lib/supabase'
import { burst } from '../lib/confetti'

const fmt = (d: string) =>
  new Date(d + 'T00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '')

export function TaskRow({
  task, color, isNew, onToggle, onRemove,
}: {
  task: Task
  color: string
  isNew: boolean
  onToggle: (t: Task) => void
  onRemove: (t: Task) => void
}) {
  const btn = useRef<HTMLButtonElement>(null)
  const [anim, setAnim] = useState(0) // cambia para reiniciar las animaciones

  function click() {
    if (!task.done && btn.current) {
      const r = btn.current.getBoundingClientRect()
      burst(r.left + r.width / 2, r.top + r.height / 2, { colors: [color, color, '#ffb547', '#8b7cf6', '#5cb85c'] })
    }
    setAnim((n) => n + 1)
    onToggle(task)
  }

  return (
    <li
      key={anim}
      style={{ ['--area' as string]: color }}
      className={`group flex min-h-14 items-center gap-3 rounded-2xl border-2 border-surface px-3 transition-colors duration-200 hover:border-line ${
        isNew ? 'row-in' : ''
      } ${anim && task.done ? 'row-glow' : ''}`}
    >
      <button
        ref={btn}
        onClick={click}
        aria-label={task.done ? `Marcar "${task.title}" como pendiente` : `Completar "${task.title}"`}
        className="relative -m-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
      >
        <span
          className={`relative flex h-[26px] w-[26px] items-center justify-center rounded-full border-[2.5px] transition-colors duration-200 ${
            task.done ? '' : 'border-line group-hover:border-muted'
          } ${anim && task.done ? 'check-pop' : ''}`}
          style={task.done ? { background: color, borderColor: color } : undefined}
        >
          {anim > 0 && task.done && <span className="ring-out absolute inset-0 rounded-full" style={{ background: color }} />}
          {task.done && (
            <svg viewBox="0 0 12 12" aria-hidden className="relative h-3 w-3.5 text-white">
              <path className={anim ? 'check-draw' : ''} d="M2.5 6.5 L5 9 L9.5 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      </button>
      <span className="flex-1 min-w-0 py-3 text-[15px] font-semibold leading-snug">
        <span className={`strike ${task.done ? 'is-done text-muted' : ''}`}>{task.title}</span>
      </span>
      {task.priority === 2 && !task.done && (
        <span className="rounded-full bg-[#ffe1d6] px-2.5 py-0.5 text-xs font-bold text-[#b2401a]">Alta</span>
      )}
      {task.due_date && <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-bold tabular-nums text-muted">{fmt(task.due_date)}</span>}
      <button onClick={() => onRemove(task)} aria-label={`Borrar "${task.title}"`}
        className="flex h-9 w-9 items-center justify-center rounded-full text-muted opacity-0 transition-opacity duration-200 hover:text-ink group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-60">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </li>
  )
}
