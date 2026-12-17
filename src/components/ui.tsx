// Primitivas de interfaz reutilizables.
import { btn } from '../lib/styles'
import { sparkleAt } from '../lib/sparkle'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { isMuted, onMuteChange, setMuted, playConfirm } from '../lib/sound'
import type { Theme } from '../lib/useTheme'
import type { Item, Kind } from '../lib/types'
import { KINDS } from '../lib/types'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-panel ${className}`}>{children}</section>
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
  const c = color ?? 'var(--ink)'
  const shape = item.kind === 'event' || item.kind === 'reminder' ? 'rounded-full' : 'rounded-[7px]'
  return (
    <button type="button"
      onClick={(e) => {
        e.stopPropagation(); setAnim((n) => n + 1)
        if (!item.done) { const r = e.currentTarget.getBoundingClientRect(); sparkleAt(r.left + r.width / 2, r.top + r.height / 2, 10) }
        onToggle()
      }}
      aria-label={item.done ? `Marcar “${item.title}” como pendiente` : `Completar “${item.title}”`}
      aria-pressed={item.done}
      className="relative -m-2 flex h-10 w-10 shrink-0 items-center justify-center"
    >
      <span key={anim}
        className={`relative flex h-[20px] w-[20px] items-center justify-center border-[1.5px] transition-colors duration-200 ${shape} ${item.done ? '' : 'border-line-strong hover:border-ink'} ${anim && item.done ? 'check-pop' : ''}`}
        style={item.done ? { background: c, borderColor: c } : undefined}>
        {anim > 0 && item.done && <span className={`ink-ring absolute inset-0 ${shape}`} style={{ background: c }} />}
        {item.done && (
          <svg viewBox="0 0 16 16" className="relative h-3 w-3" aria-hidden>
            <path className={anim ? 'check-draw' : ''} d="M3.5 8.5 6.5 11.5 12.5 5" fill="none" stroke="var(--paper)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
    <div role="radiogroup" aria-label={label} className={`inline-flex rounded-[10px] bg-surface p-0.5 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
      {options.map((o) => (
        <button type="button" key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={`inline-flex items-center gap-1.5 rounded-[8px] font-medium transition-all duration-200 ${size === 'sm' ? 'h-8 px-2.5' : 'h-9 px-3'} ${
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
    <div role="radiogroup" aria-label="Tema" className="relative flex h-10 w-[5.5rem] rounded-full border border-line bg-panel p-[3px]">
      <span aria-hidden className={`absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-full bg-ink transition-transform duration-300 ease-out-soft ${theme === 'night' ? 'translate-x-full' : ''}`} />
      {(['day', 'night'] as const).map((t) => (
        <button key={t} role="radio" aria-checked={theme === t} aria-label={t === 'day' ? 'Tema día' : 'Tema noche'} onClick={() => onChange(t)}
          className={`relative flex flex-1 items-center justify-center rounded-full transition-colors duration-300 ${theme === t ? 'text-paper' : 'text-muted hover:text-ink'}`}>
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
      <div className="backdrop-in absolute inset-0 bg-[rgb(20_19_18/.32)] backdrop-blur-[2px]" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label}
        className={`dialog-in relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-line bg-panel shadow-2 sm:rounded-2xl ${width}`}>
        {children}
      </div>
    </div>
  )
}

export function Empty({ title, body, action, kit }: { title: string; body?: string; action?: ReactNode; kit?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {kit}
      <p className="mt-3 font-display text-lg font-medium">{title}</p>
      {body && <p className="mt-1 max-w-xs text-sm text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
