// Triángulo "▷ open chart" / "open calendar ◁" del boceto
export function DisclosureButton({
  open, onClick, label, side = 'left',
}: { open: boolean; onClick: () => void; label: string; side?: 'left' | 'right' }) {
  const tri = (
    <svg viewBox="0 0 10 10" className={`h-3 w-3 transition-transform duration-200 ${
      side === 'left' ? (open ? 'rotate-90' : '') : (open ? '-rotate-90' : 'rotate-180')
    }`}>
      <path d="M2 1 L9 5 L2 9 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
  return (
    <button onClick={onClick} aria-expanded={open}
      className="inline-flex items-center gap-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100">
      {side === 'left' && tri}
      <span>{label}</span>
      {side === 'right' && tri}
    </button>
  )
}
