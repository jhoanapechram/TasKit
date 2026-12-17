import type { Theme } from '../lib/useTheme'

// Píldora día | noche del boceto
export function ThemeToggle({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  const night = theme === 'night'
  return (
    <div role="radiogroup" aria-label="Tema" className="relative flex h-11 w-[6.5rem] rounded-full bg-panel/80 p-1 shadow-soft backdrop-blur">
      <span aria-hidden className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full transition-all duration-300 ease-out ${night ? 'translate-x-full bg-[#6c63ff]' : 'bg-sun'}`} />
      {(['day', 'night'] as const).map((t) => (
        <button key={t} role="radio" aria-checked={theme === t} aria-label={t === 'day' ? 'Día' : 'Noche'} onClick={() => onChange(t)}
          className={`relative flex-1 flex items-center justify-center rounded-full transition-colors duration-300 ${theme === t ? (t === 'day' ? 'text-[#1f2340]' : 'text-white') : 'text-muted hover:text-ink'}`}>
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {t === 'day'
              ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
              : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}
          </svg>
        </button>
      ))}
    </div>
  )
}
