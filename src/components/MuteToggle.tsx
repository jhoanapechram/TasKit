import { useState } from 'react'
import { isMuted, setMuted, playComplete } from '../lib/sound'

export function MuteToggle() {
  const [muted, set] = useState(isMuted)
  function flip() {
    setMuted(!muted)
    set(!muted)
    if (muted) playComplete() // al reactivar, una muestra del sonido
  }
  const label = muted ? 'Activar sonido' : 'Silenciar'
  return (
    <button onClick={flip} aria-label={label} title={label} aria-pressed={muted}
      className="h-11 w-11 rounded-full flex items-center justify-center bg-panel/80 text-ink shadow-soft backdrop-blur transition-transform duration-200 hover:-translate-y-0.5">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {muted ? <path d="m22 9-6 6M16 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
      </svg>
    </button>
  )
}
