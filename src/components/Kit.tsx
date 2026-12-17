// Kit, el gatito de TasKit. Dibujo original en SVG.
export type Mood = 'happy' | 'calm' | 'sad' | 'celebrate'

const INK = 'var(--ink)'
const FUR = 'var(--kit-fur)'
const STRIPE = 'var(--kit-stripe)'
const BLUSH = 'var(--kit-blush)'

export function Kit({ mood, size = 160, className = '' }: { mood: Mood; size?: number; className?: string }) {
  const happy = mood === 'happy' || mood === 'celebrate'
  const sad = mood === 'sad'
  return (
    <svg viewBox="0 0 160 160" width={size} height={size} role="img"
      aria-label={sad ? 'Kit está triste' : happy ? 'Kit está feliz' : 'Kit está tranquilo'}
      className={`kit kit-${mood} overflow-visible ${className}`}>
      <ellipse cx="80" cy="150" rx="44" ry="5" fill={INK} opacity="0.08" className="kit-shadow" />

      <g className="kit-jump">
        {/* cola */}
        <path className="kit-tail" d="M112 132 C 140 128, 146 100, 134 84 C 130 79, 124 82, 128 88 C 136 100, 130 118, 110 122"
          fill={FUR} stroke={INK} strokeWidth="3" strokeLinejoin="round" />

        {/* cuerpo */}
        <g className="kit-body">
          <path d="M44 146 C 40 112, 56 92, 80 92 C 104 92, 120 112, 116 146 Z" fill={FUR} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M66 104 C 72 112, 88 112, 94 104" fill="none" stroke={STRIPE} strokeWidth="3" strokeLinecap="round" opacity=".6" />
          <ellipse cx="66" cy="145" rx="10" ry="6" fill={FUR} stroke={INK} strokeWidth="3" />
          <ellipse cx="94" cy="145" rx="10" ry="6" fill={FUR} stroke={INK} strokeWidth="3" />
        </g>

        {/* cabeza */}
        <g className="kit-head">
          <g className="kit-ear-l">
            <path d="M46 56 L50 18 L78 40 Z" fill={FUR} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M53 44 L55 28 L67 38 Z" fill={BLUSH} />
          </g>
          <g className="kit-ear-r">
            <path d="M114 56 L110 18 L82 40 Z" fill={FUR} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M107 44 L105 28 L93 38 Z" fill={BLUSH} />
          </g>
          <ellipse cx="80" cy="64" rx="42" ry="34" fill={FUR} stroke={INK} strokeWidth="3" />
          {/* rayitas */}
          <path d="M72 34 v8 M80 32 v10 M88 34 v8" stroke={STRIPE} strokeWidth="3" strokeLinecap="round" />

          {/* ojos */}
          {happy && (
            <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round">
              <path d="M56 66 Q63 56 70 66" />
              <path d="M90 66 Q97 56 104 66" />
            </g>
          )}
          {mood === 'calm' && (
            <g className="kit-blink" fill={INK}>
              <ellipse cx="63" cy="63" rx="5" ry="6" />
              <ellipse cx="97" cy="63" rx="5" ry="6" />
              <circle cx="65" cy="61" r="1.6" fill="#fff" />
              <circle cx="99" cy="61" r="1.6" fill="#fff" />
            </g>
          )}
          {sad && (
            <g>
              <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
                <path d="M53 58 Q60 52 68 51" />
                <path d="M107 58 Q100 52 92 51" />
              </g>
              <g fill={INK}>
                <path d="M57 64 a6 6 0 0 0 12 0 Z" />
                <path d="M91 64 a6 6 0 0 0 12 0 Z" />
              </g>
              <path className="kit-tear" d="M60 72 q-3 5 0 7 q3 -2 0 -7" fill="#7fb2d9" />
            </g>
          )}

          {/* mejillas */}
          {!sad && (
            <g fill={BLUSH} opacity=".7">
              <ellipse cx="52" cy="76" rx="6" ry="3.5" />
              <ellipse cx="108" cy="76" rx="6" ry="3.5" />
            </g>
          )}

          {/* nariz y boca */}
          <path d="M76 72 h8 l-4 4 Z" fill={BLUSH} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {happy && <path d="M72 78 Q76 86 80 78 Q84 86 88 78" />}
            {mood === 'calm' && <path d="M74 79 Q77 82 80 79 Q83 82 86 79" />}
            {sad && <path d="M73 85 Q80 79 87 85" />}
          </g>

          {/* bigotes */}
          <g stroke={INK} strokeWidth="1.75" strokeLinecap="round" opacity=".55">
            <path d="M40 70 L28 67 M40 76 L27 78" />
            <path d="M120 70 L132 67 M120 76 L133 78" />
          </g>
        </g>
      </g>

      {mood === 'celebrate' && (
        <g className="kit-hearts" fill="var(--accent)">
          <path className="kit-heart h1" d="M24 40 c-4 -6 -12 -2 -8 4 l8 8 l8 -8 c4 -6 -4 -10 -8 -4 z" />
          <path className="kit-heart h2" d="M136 30 c-3 -5 -10 -2 -7 3 l7 7 l7 -7 c3 -5 -4 -8 -7 -3 z" />
          <path className="kit-heart h3" d="M140 70 c-2 -4 -7 -1 -5 2 l5 5 l5 -5 c2 -3 -3 -6 -5 -2 z" />
        </g>
      )}
    </svg>
  )
}

/** Cabecita para el logo */
export function KitMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="40 14 80 86" className={className} aria-hidden>
      <path d="M46 56 L50 18 L78 40 Z M114 56 L110 18 L82 40 Z" fill="var(--kit-fur)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
      <ellipse cx="80" cy="64" rx="40" ry="32" fill="var(--kit-fur)" stroke="var(--ink)" strokeWidth="4" />
      <g fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round">
        <path d="M56 66 Q63 57 70 66" /><path d="M90 66 Q97 57 104 66" />
      </g>
      <path d="M76 73 h8 l-4 4 Z" fill="var(--kit-blush)" />
    </svg>
  )
}
