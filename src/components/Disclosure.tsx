// "▷ open chart" / "open calendar ◁" del boceto
export function DisclosureButton({
  open, onClick, label, side = 'left', controls,
}: { open: boolean; onClick: () => void; label: string; side?: 'left' | 'right'; controls?: string }) {
  const rot = side === 'left' ? (open ? 'rotate-90' : '') : (open ? 'rotate-90' : 'rotate-180')
  const tri = (
    <svg viewBox="0 0 10 10" aria-hidden className={`h-2.5 w-2.5 transition-transform duration-200 ease-out ${rot}`}>
      <path d="M2 1 L9 5 L2 9 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
  return (
    <button onClick={onClick} aria-expanded={open} aria-controls={controls}
      className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-ink">
      {side === 'left' && tri}
      <span>{label}</span>
      {side === 'right' && tri}
    </button>
  )
}
