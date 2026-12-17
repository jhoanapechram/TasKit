// Clases compartidas de botones y campos
export const btn = {
  primary: 'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-ink px-4 text-sm font-medium text-paper transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[.98] disabled:opacity-40',
  ghost: 'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-3 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface hover:text-ink',
  outline: 'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-line-strong px-4 text-sm font-medium transition-colors duration-150 hover:bg-surface',
  danger: 'inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90',
  icon: 'inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors duration-150 hover:bg-surface hover:text-ink',
}
export const field = 'h-10 w-full rounded-[10px] border border-line bg-panel px-3 text-sm outline-none transition-colors duration-150 placeholder:text-muted/80 hover:border-line-strong focus:border-ink'

