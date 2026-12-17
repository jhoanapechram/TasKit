import type { Theme } from '../lib/useTheme'

// Píldora día | noche, como en el boceto
export function ThemeToggle({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  const base = 'flex-1 flex items-center justify-center rounded-full transition-colors duration-300'
  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className="relative flex h-10 w-28 rounded-full border border-neutral-300 dark:border-neutral-700 p-1"
    >
      <span
        className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-neutral-900 dark:bg-neutral-100 transition-transform duration-300 ${
          theme === 'night' ? 'translate-x-full' : ''
        }`}
      />
      <button role="radio" aria-checked={theme === 'day'} onClick={() => onChange('day')}
        className={`${base} relative ${theme === 'day' ? 'text-white' : 'text-neutral-400'}`} aria-label="Día">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </button>
      <button role="radio" aria-checked={theme === 'night'} onClick={() => onChange('night')}
        className={`${base} relative ${theme === 'night' ? 'text-neutral-900' : 'text-neutral-400'}`} aria-label="Noche">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      </button>
    </div>
  )
}
