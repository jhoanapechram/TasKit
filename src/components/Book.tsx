import type { Area } from '../lib/types'

/** Lomo de libro: color del área, bandas doradas y título vertical */
export function Spine({ area, height, width, pct, pending }: { area: Area; height: number; width: number; pct: number; pending: number }) {
  return (
    <span className="book-spine relative flex flex-col items-center justify-between overflow-hidden rounded-[3px_4px_4px_3px] py-3 text-[var(--kit-belly)]"
      style={{ height, width, background: `linear-gradient(90deg, color-mix(in srgb, ${area.color} 70%, black) 0%, ${area.color} 14%, color-mix(in srgb, ${area.color} 88%, white) 40%, ${area.color} 70%, color-mix(in srgb, ${area.color} 65%, black) 100%)` }}>
      <span aria-hidden className="absolute inset-x-0 top-5 h-px bg-[#e6c98a]/70" />
      <span aria-hidden className="absolute inset-x-0 top-6 h-px bg-[#e6c98a]/40" />
      <span className="mt-6 line-clamp-1 font-display text-[13px] font-semibold tracking-[.08em] [writing-mode:vertical-rl] [max-height:calc(100%-5.5rem)]">{area.name}</span>
      <span className="flex flex-col items-center gap-1">
        {pending > 0 && <span className="text-[10px] tabular-nums opacity-80">{pending}</span>}
        <span aria-hidden className="h-4 w-4 rounded-full border border-[#e6c98a]/70 text-[0px]" style={{ background: `conic-gradient(#e6c98a ${pct * 3.6}deg, transparent 0)` }} />
      </span>
      <span aria-hidden className="absolute inset-x-0 bottom-9 h-px bg-[#e6c98a]/40" />
    </span>
  )
}

/** Portada del libro (cuando sale del estante) */
export function Cover({ area }: { area: Area }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[4px_10px_10px_4px] p-6 text-center text-[var(--kit-belly)] [backface-visibility:hidden]"
      style={{ background: `radial-gradient(120% 90% at 30% 20%, color-mix(in srgb, ${area.color} 80%, white), ${area.color} 45%, color-mix(in srgb, ${area.color} 60%, black))` }}>
      <span aria-hidden className="absolute inset-3 rounded-[4px_8px_8px_4px] border border-[#e6c98a]/60" />
      <span aria-hidden className="absolute inset-4 rounded-[3px_7px_7px_3px] border border-[#e6c98a]/30" />
      <svg aria-hidden viewBox="0 0 40 40" className="mb-4 h-9 w-9 text-[#e6c98a]"><path d="M20 4l3.5 10.5L34 18l-10.5 3.5L20 32l-3.5-10.5L6 18l10.5-3.5z" fill="currentColor" opacity=".9" /></svg>
      <span className="font-display text-2xl font-semibold leading-tight">{area.name}</span>
      <span className="mt-3 h-px w-12 bg-[#e6c98a]/70" />
    </div>
  )
}
