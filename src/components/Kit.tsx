// Kit, el gatito de TasKit. Ilustración original en SVG.
import { useId } from 'react'

export type Mood = 'happy' | 'calm' | 'sad' | 'celebrate'

const L = 'var(--kit-line)'

export function Kit({ mood, size = 180, className = '' }: { mood: Mood; size?: number; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const fur = `fur-${uid}`
  const shade = `shade-${uid}`
  const happy = mood === 'happy' || mood === 'celebrate'
  const sad = mood === 'sad'
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img"
      aria-label={sad ? 'Kit está triste' : happy ? 'Kit está feliz' : 'Kit está tranquilo'}
      className={`kit kit-${mood} overflow-visible ${className}`}>
      <defs>
        <radialGradient id={fur} cx="40%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffc788" />
          <stop offset=".6" stopColor="var(--kit-fur)" />
          <stop offset="1" stopColor="var(--kit-fur-dark)" />
        </radialGradient>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".12" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse className="kit-shadow" cx="100" cy="193" rx="54" ry="7" fill="#000" opacity=".14" />

      <g className="kit-jump">
        {/* cola */}
        <g className="kit-tail">
          <path d="M136 176 C 176 172, 186 130, 164 108" fill="none" stroke={L} strokeWidth="22" strokeLinecap="round" />
          <path d="M136 176 C 176 172, 186 130, 164 108" fill="none" stroke="var(--kit-fur)" strokeWidth="14" strokeLinecap="round" />
          <path d="M170 150 l10 2 M175 130 l9 -2" stroke="var(--kit-stripe)" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* cuerpo */}
        <g className="kit-body">
          <path d="M56 188 C 50 142, 70 120, 100 120 C 130 120, 150 142, 144 188 Z" fill={`url(#${fur})`} stroke={L} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="100" cy="160" rx="24" ry="26" fill="var(--kit-cream)" />
          <path d="M60 150 h10 M58 164 h10 M140 150 h-10 M142 164 h-10" stroke="var(--kit-stripe)" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="78" cy="188" rx="15" ry="9" fill="var(--kit-cream)" stroke={L} strokeWidth="4" />
          <ellipse cx="122" cy="188" rx="15" ry="9" fill="var(--kit-cream)" stroke={L} strokeWidth="4" />
          <path d="M74 186 v4 M82 186 v4 M118 186 v4 M126 186 v4" stroke={L} strokeWidth="2" strokeLinecap="round" opacity=".5" />
        </g>

        {/* cabeza */}
        <g className="kit-head">
          <ellipse cx="100" cy="128" rx="44" ry="8" fill={`url(#${shade})`} />
          <g className="kit-ear-l">
            <path d="M46 78 L50 22 L94 52 Z" fill={`url(#${fur})`} stroke={L} strokeWidth="4" strokeLinejoin="round" />
            <path d="M57 62 L59 38 L80 52 Z" fill="var(--kit-blush)" />
          </g>
          <g className="kit-ear-r">
            <path d="M154 78 L150 22 L106 52 Z" fill={`url(#${fur})`} stroke={L} strokeWidth="4" strokeLinejoin="round" />
            <path d="M143 62 L141 38 L120 52 Z" fill="var(--kit-blush)" />
          </g>
          <ellipse cx="100" cy="86" rx="60" ry="46" fill={`url(#${fur})`} stroke={L} strokeWidth="4" />
          <path d="M90 42 q3 8 0 15 M100 40 v18 M110 42 q-3 8 0 15" stroke="var(--kit-stripe)" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M42 84 h11 M43 95 h9 M158 84 h-11 M157 95 h-9" stroke="var(--kit-stripe)" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="100" cy="106" rx="24" ry="16" fill="var(--kit-cream)" />

          {/* ojos */}
          {happy && (
            <g fill="none" stroke={L} strokeWidth="5.5" strokeLinecap="round">
              <path d="M66 88 Q77 73 88 88" />
              <path d="M112 88 Q123 73 134 88" />
            </g>
          )}
          {mood === 'calm' && (
            <g className="kit-blink">
              <ellipse cx="77" cy="84" rx="9" ry="11" fill={L} />
              <ellipse cx="123" cy="84" rx="9" ry="11" fill={L} />
              <circle cx="80" cy="79" r="3.6" fill="#fff" />
              <circle cx="126" cy="79" r="3.6" fill="#fff" />
              <circle cx="74" cy="89" r="1.8" fill="#fff" />
              <circle cx="120" cy="89" r="1.8" fill="#fff" />
            </g>
          )}
          {sad && (
            <g>
              <g fill="none" stroke={L} strokeWidth="4.5" strokeLinecap="round">
                <path d="M64 70 Q72 62 86 62" />
                <path d="M136 70 Q128 62 114 62" />
              </g>
              <ellipse cx="77" cy="88" rx="8" ry="9" fill={L} />
              <ellipse cx="123" cy="88" rx="8" ry="9" fill={L} />
              <circle cx="79" cy="85" r="3.5" fill="#fff" />
              <circle cx="125" cy="85" r="3.5" fill="#fff" />
              <path className="kit-tear" d="M68 98 q-5 8 0 11 q5 -3 0 -11" fill="#7cc4f5" stroke={L} strokeWidth="1.5" />
            </g>
          )}

          {!sad && (
            <g fill="var(--kit-blush)" opacity=".85">
              <ellipse cx="60" cy="104" rx="10" ry="6" />
              <ellipse cx="140" cy="104" rx="10" ry="6" />
            </g>
          )}

          <path d="M93 98 h14 l-7 7 Z" fill="var(--kit-blush)" stroke={L} strokeWidth="3" strokeLinejoin="round" />
          {happy && (
            <g>
              <path d="M86 108 Q100 128 114 108 Z" fill="#b8423a" stroke={L} strokeWidth="3" strokeLinejoin="round" />
              <path d="M93 116 Q100 112 107 116 Q104 122 100 122 Q96 122 93 116 Z" fill="#ff8f8f" />
            </g>
          )}
          {mood === 'calm' && <path d="M88 110 Q94 116 100 110 Q106 116 112 110" fill="none" stroke={L} strokeWidth="3.5" strokeLinecap="round" />}
          {sad && <path d="M88 118 Q100 108 112 118" fill="none" stroke={L} strokeWidth="3.5" strokeLinecap="round" />}

          <g stroke={L} strokeWidth="2.5" strokeLinecap="round" opacity=".6">
            <path d="M46 102 L26 98 M46 110 L27 114" />
            <path d="M154 102 L174 98 M154 110 L173 114" />
          </g>
        </g>
      </g>

      {mood === 'celebrate' && (
        <g className="kit-hearts" fill="var(--accent)" stroke={L} strokeWidth="2">
          <path className="kit-heart h1" d="M22 50 c-5 -8 -16 -3 -11 5 l11 11 l11 -11 c5 -8 -6 -13 -11 -5 z" />
          <path className="kit-heart h2" d="M178 38 c-4 -6 -13 -2 -9 4 l9 9 l9 -9 c4 -6 -5 -10 -9 -4 z" />
          <path className="kit-heart h3" d="M184 88 c-3 -5 -9 -1 -6 3 l6 6 l6 -6 c3 -4 -3 -8 -6 -3 z" />
        </g>
      )}
    </svg>
  )
}

/** Cabecita para el logo */
export function KitMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="38 16 124 120" className={className} aria-hidden>
      <path d="M46 78 L50 22 L94 52 Z M154 78 L150 22 L106 52 Z" fill="var(--kit-fur)" stroke="var(--kit-line)" strokeWidth="7" strokeLinejoin="round" />
      <ellipse cx="100" cy="86" rx="58" ry="44" fill="var(--kit-fur)" stroke="var(--kit-line)" strokeWidth="7" />
      <ellipse cx="100" cy="106" rx="22" ry="14" fill="var(--kit-cream)" />
      <g fill="none" stroke="var(--kit-line)" strokeWidth="7" strokeLinecap="round">
        <path d="M66 88 Q77 74 88 88" /><path d="M112 88 Q123 74 134 88" />
      </g>
      <path d="M93 98 h14 l-7 7 Z" fill="var(--kit-blush)" />
    </svg>
  )
}
