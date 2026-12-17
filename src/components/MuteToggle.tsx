import { useState } from 'react'
import { isMuted, setMuted, playComplete } from '../lib/sound'

export function MuteToggle() {
  const [muted, set] = useState(isMuted)
  function flip() {
    setMuted(!muted)
    set(!muted)
    if (muted) playComplete() // al reactivar, una muestra del sonido
  }
  return (
    <button onClick={flip} aria-label={muted ? 'Activar sonido' : 'Silenciar'} title={muted ? 'Activar sonido' : 'Silenciar'}
      className="h-10 w-10 rounded-full border border-neutral-300 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-current">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {muted ? <path d="m22 9-6 6M16 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
      </svg>
    </button>
  )
}
