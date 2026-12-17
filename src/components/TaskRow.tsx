import { useRef, useState } from 'react'
import type { Task } from '../lib/supabase'
import { burst } from '../lib/confetti'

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
      burst(r.left + r.width / 2, r.top + r.height / 2, { colors: [color, '#f59e0b', '#ec4899', '#10b981'] })
    }
    setAnim((n) => n + 1)
    onToggle(task)
  }

  const date = task.due_date?.slice(5).split('-').reverse().join('/')

  return (
    <li
      key={anim}
      style={{ ['--area' as string]: color }}
      className={`group flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-neutral-100/60 dark:hover:bg-neutral-900 ${
        isNew ? 'row-in' : ''
      } ${anim && task.done ? 'row-glow' : ''}`}
    >
      <button
        ref={btn}
        onClick={click}
        aria-label={task.done ? 'Marcar pendiente' : 'Completar'}
        className={`relative h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
          task.done ? '' : 'border-neutral-400 hover:border-current'
        } ${anim && task.done ? 'check-pop' : ''}`}
        style={task.done ? { background: color, borderColor: color } : undefined}
      >
        {anim > 0 && task.done && <span className="ring-out absolute inset-0 rounded-full" style={{ background: color }} />}
        {task.done && (
          <svg viewBox="0 0 12 12" className="relative h-3 w-3 text-white">
            <path className={anim ? 'check-draw' : ''} d="M2.5 6.5 L5 9 L9.5 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <span className={`flex-1 min-w-0`}>
        <span className={`strike ${task.done ? 'is-done text-neutral-400' : ''}`}>{task.title}</span>
      </span>
      {date && <span className="text-xs text-neutral-500">{date}</span>}
      {task.priority === 2 && !task.done && <span className="text-xs text-red-500">alta</span>}
      <button onClick={() => onRemove(task)} aria-label="Borrar tarea"
        className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-neutral-400 hover:text-red-500">×</button>
    </li>
  )
}
