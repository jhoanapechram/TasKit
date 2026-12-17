import type { Area } from '../lib/types'
import { folderPaper, code } from '../lib/folder'

/** Carpeta de pie (archivero): pestaña arriba a la derecha, nombre vertical, avance abajo */
export function FolderCard({ area, index, pct, pending }: { area: Area; index: number; pct: number; pending: number }) {
  return (
    <span className="folder-shape relative block h-full w-full" style={{ background: folderPaper(area.color) }}>
      <span aria-hidden className="folder-grain absolute inset-0" />
      <span className="absolute left-3 top-[7px] text-[10px] font-bold tracking-wide text-[#2b1f28]/70">{code(index)}</span>
      <span className="absolute left-4 top-12 bottom-24 font-display text-[26px] font-extrabold leading-none text-[#2b1f28] [writing-mode:vertical-rl] line-clamp-1">{area.name}</span>
      <span className="absolute inset-x-4 bottom-4 text-[#2b1f28]">
        <span className="block text-[12px] font-semibold tabular-nums">{pending === 0 ? 'Al día' : pending === 1 ? '1 pendiente' : `${pending} pendientes`}</span>
        <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-[#2b1f28]/15">
          <span className="block h-full rounded-full bg-[#2b1f28]/70" style={{ width: `${pct}%` }} />
        </span>
      </span>
    </span>
  )
}

/** Portada de la carpeta en la animación de apertura */
export function FolderFront({ area, index }: { area: Area; index: number }) {
  return (
    <div className="folder-shape absolute inset-0 [backface-visibility:hidden]" style={{ background: folderPaper(area.color, 55) }}>
      <span aria-hidden className="folder-grain absolute inset-0" />
      <span className="absolute left-4 top-[7px] text-[11px] font-bold text-[#2b1f28]/70">{code(index)}</span>
      <div className="absolute inset-x-6 top-16 text-[#2b1f28]">
        <p className="text-[12px] font-semibold">Expediente</p>
        <p className="mt-2 font-display text-3xl font-extrabold leading-[.95]">{area.name}</p>
        <span aria-hidden className="mt-5 block border-t-2 border-dashed border-[#2b1f28]/30" />
      </div>
    </div>
  )
}

/** Clip negro de papelería */
export function BinderClip({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 56" className={className}>
      <path d="M14 22 L10 4 Q24 -2 38 4 L34 22" fill="none" stroke="#9a9aa0" strokeWidth="3" strokeLinecap="round" />
      <rect x="4" y="20" width="40" height="22" rx="4" fill="#232326" />
      <path d="M4 36 L44 36" stroke="#3b3b40" strokeWidth="2" />
    </svg>
  )
}
