// Primitivas de interfaz reutilizables.
import { btn } from '../lib/styles'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { isMuted, onMuteChange, setMuted, playConfirm } from '../lib/sound'
import type { Theme } from '../lib/useTheme'
import type { Item, Kind } from '../lib/types'
import { KINDS } from '../lib/types'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[20px] bg-panel shadow-1 ${className}`}>{children}</section>
}

export function KindDot({ kind, className = '' }: { kind: Kind; className?: string }) {
  const c = KINDS[kind].color
  if (kind === 'deadline') return <span aria-hidden className={`inline-block h-2 w-2 rotate-45 ${className}`} style={{ background: c }} />
  if (kind === 'event') return <span aria-hidden className={`inline-block h-2 w-2 rounded-full ${className}`} style={{ background: c }} />
  if (kind === 'reminder') return <span aria-hidden className={`inline-block h-2 w-2 rounded-full border-[1.5px] ${className}`} style={{ borderColor: c }} />
  return <span aria-hidden className={`inline-block h-2 w-2 rounded-[2px] ${className}`} style={{ background: c }} />
}

export function KindBadge({ kind }: { kind: Kind }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <KindDot kind={kind} /> {KINDS[kind].label}
    </span>
  )
}

/** Casilla de completar con trazo animado y onda de tinta */
export function Check({ item, onToggle, color }: { item: Item; onToggle: () => void; color?: string }) {
  const [anim, setAnim] = useState(0)
  const c = color ?? 'var(--k-task)'
  const shape = item.kind === 'event' || item.kind === 'reminder' ? 'rounded-full' : 'rounded-[7px]'
  return (
    <button type="button"
      onClick={(e) => {
        e.stopPropagation(); setAnim((n) => n + 1)
        onToggle()
      }}
      aria-label={item.done ? `Marcar “${item.title}” como pendiente` : `Completar “${item.title}”`}
      aria-pressed={item.done}
      className="relative -m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
    >
      <span key={anim}
        className={`relative flex h-[20px] w-[22px] items-center justify-center border-2 transition-colors duration-200 ${shape} ${item.done ? '' : 'border-line-strong hover:border-ink'} ${anim && item.done ? 'check-pop' : ''}`}
        style={item.done ? { background: c, borderColor: c } : undefined}>
        {anim > 0 && item.done && <span className={`ink-ring absolute inset-0 ${shape}`} style={{ background: c }} />}
        {item.done && (
          <svg viewBox="0 0 16 16" className="relative h-3 w-3" aria-hidden>
            <path className={anim ? 'check-draw' : ''} d="M3.5 8.5 6.5 11.5 12.5 5" fill="none" stroke="var(--panel)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </button>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label, size = 'md' }: {
  value: T; options: { value: T; label: string; icon?: IconName }[]; onChange: (v: T) => void; label: string; size?: 'sm' | 'md'
}) {
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex rounded-full bg-surface p-1 ${size === 'sm' ? 'text-[13px]' : 'text-[15px]'}`}>
      {options.map((o) => (
        <button type="button" key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={`inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ${size === 'sm' ? 'h-9 px-3' : 'h-10 px-4'} ${
            value === o.value ? 'bg-panel text-ink shadow-1' : 'text-muted hover:text-ink'}`}>
          {o.icon && <Icon name={o.icon} className="h-4 w-4" />}{o.label}
        </button>
      ))}
    </div>
  )
}

/** Píldora día | noche (boceto) */
export function ThemeToggle({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  return (
    <div role="radiogroup" aria-label="Tema" className="relative flex h-11 w-[6rem] rounded-full bg-surface p-[3px]">
      <span aria-hidden className={`absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-full bg-[#16336f] dark:bg-[#efedde] transition-transform duration-300 ease-out-soft ${theme === 'night' ? 'translate-x-full' : ''}`} />
      {(['day', 'night'] as const).map((t) => (
        <button key={t} role="radio" aria-checked={theme === t} aria-label={t === 'day' ? 'Tema día' : 'Tema noche'} onClick={() => onChange(t)}
          className={`relative flex flex-1 items-center justify-center rounded-full transition-colors duration-300 ${theme === t ? 'text-[#fffdf6] dark:text-[#16336f]' : 'text-muted hover:text-ink'}`}>
          <Icon name={t === 'day' ? 'sun' : 'moon'} className="h-4 w-4" />
        </button>
      ))}
    </div>
  )
}

export function SoundToggle() {
  const [muted, set] = useState(isMuted)
  useEffect(() => onMuteChange(set), [])
  const label = muted ? 'Activar sonidos' : 'Silenciar sonidos'
  return (
    <button onClick={() => { setMuted(!muted); if (muted) setTimeout(playConfirm, 0) }} aria-label={label} title={label} aria-pressed={!muted} className={btn.icon}>
      <Icon name={muted ? 'mute' : 'sound'} />
    </button>
  )
}

/** Diálogo modal (hoja inferior en móvil) */
export function Modal({ open, onClose, label, children, width = 'max-w-lg' }: { open: boolean; onClose: () => void; label: string; children: ReactNode; width?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6">
      <div className="backdrop-in absolute inset-0 bg-[rgb(15_37_82/.45)]" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label}
        className={`dialog-in relative max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-panel shadow-2 sm:rounded-[28px] ${width}`}>
        {children}
      </div>
    </div>
  )
}

export function Empty({ title, body, action, kit }: { title: string; body?: string; action?: ReactNode; kit?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {kit}
      <p className="mt-3 font-display text-xl font-bold text-title">{title}</p>
      {body && <p className="mt-2 max-w-xs text-[15px] text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
