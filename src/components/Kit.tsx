// Kit, el gatito de TasKit. Dibujado con trazo redondeado de 3.2 px, sin relleno.
// Estados: calm (parpadea), happy (ojos ^ ^), celebrate (salta y caen pétalos), sad (orejas abajo y lágrima).
import type { Mood } from '../lib/storeContext'

export function Kit({ mood, size = 120, className = '' }: { mood: Mood; size?: number; className?: string }) {
  const happy = mood === 'happy' || mood === 'celebrate'
  const sad = mood === 'sad'
  const label = sad ? 'Kit está triste' : happy ? 'Kit está feliz' : 'Kit está tranquilo'
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={label}
      className={`kit kit-${mood} overflow-visible ${className}`}>
      <ellipse className="kit-shadow" cx="60" cy="113" rx="34" ry="3.5" fill="var(--indigo)" opacity=".1" />
      <g className="kit-jump">
        <path className="kit-tail" d="M86 104 C 104 104, 108 86, 100 76" fill="none" stroke="var(--ink)" strokeWidth="3.2" strokeLinecap="round" />
        {/* cuerpo */}
        <path d="M30 110 C 26 84, 36 66, 60 66 C 84 66, 94 84, 90 110 Z" fill="var(--kit-fill)" stroke="var(--ink)" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M50 98 Q60 104 70 98" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" opacity=".5" />
        {/* cabeza */}
        <g className="kit-head">
          <g className="kit-ear-l"><path d="M28 46 Q28 20 34 16 Q40 18 52 32 Z" fill="var(--kit-fill)" stroke="var(--ink)" strokeWidth="3.2" strokeLinejoin="round" /></g>
          <g className="kit-ear-r"><path d="M92 46 Q92 20 86 16 Q80 18 68 32 Z" fill="var(--kit-fill)" stroke="var(--ink)" strokeWidth="3.2" strokeLinejoin="round" /></g>
          <ellipse cx="60" cy="50" rx="35" ry="27" fill="var(--kit-fill)" stroke="var(--ink)" strokeWidth="3.2" strokeLinejoin="round" />
          {mood === 'calm' && (
            <g className="kit-blink" fill="var(--ink)">
              <ellipse cx="47" cy="50" rx="3.2" ry="3.8" />
              <ellipse cx="73" cy="50" rx="3.2" ry="3.8" />
            </g>
          )}
          {happy && (
            <g fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round">
              <path d="M42.5 52 Q47 46 51.5 52" /><path d="M68.5 52 Q73 46 77.5 52" />
            </g>
          )}
          {sad && (
            <g>
              <g fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round">
                <path d="M42 49 Q47 53 52 50" /><path d="M78 49 Q73 53 68 50" />
              </g>
              <path className="kit-tear" d="M44 56 q-2.4 4 0 5.4 q2.4 -1.4 0 -5.4" fill="var(--k-event)" />
            </g>
          )}
          {!sad && (
            <g fill="var(--blush)" opacity=".8">
              <ellipse cx="40" cy="59" rx="4" ry="2.2" /><ellipse cx="80" cy="59" rx="4" ry="2.2" />
            </g>
          )}
          <path d="M58 57.5 h4 l-2 2.2 Z" fill="var(--ink)" />
          {happy && <path d="M55.5 61.5 Q58 64.5 60 62 Q62 64.5 64.5 61.5" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />}
          {mood === 'calm' && <path d="M56.5 62 Q60 64 63.5 62" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />}
          {sad && <path d="M56 64.5 Q60 61.5 64 64.5" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />}
        </g>
      </g>
      {mood === 'celebrate' && (
        <g fill="var(--lila)">
          {[[14, 30, 0], [104, 22, .15], [108, 60, .3], [18, 70, .45]].map(([x, y, d], i) => (
            <path key={i} className="kit-petal" style={{ animationDelay: `${d}s` }}
              d={`M${x} ${y} c3 -4 8 -3 7 2 c-1 4 -5 5 -7 3 c-2 2 -6 1 -7 -3 c-1 -5 4 -6 7 -2z`} />
          ))}
        </g>
      )}
    </svg>
  )
}

/** Logotipo: la cara de Kit con trazo dentro de una placa azul marino */
export function Hanko({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect x="1" y="1" width="38" height="38" rx="11" fill="var(--brand)" />
      <path d="M11 27 Q11 13 14 11 Q17 12 20 17 Q23 12 26 11 Q29 13 29 27 Q29 31 20 31 Q11 31 11 27Z" fill="none" stroke="var(--on-brand)" strokeWidth="2.2" strokeLinejoin="round" />
      <g fill="var(--on-brand)"><circle cx="16.5" cy="23" r="1.4" /><circle cx="23.5" cy="23" r="1.4" /></g>
    </svg>
  )
}
