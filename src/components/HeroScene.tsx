// Paisaje ilustrado detrás del saludo: cielo, sol o luna, nubes y colinas.
export function HeroScene({ night }: { night: boolean }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 360" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sky-top)" />
          <stop offset="1" stopColor="var(--sky-bottom)" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--sun)" stopOpacity=".55" />
          <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1000" height="360" fill="url(#sky)" />

      {night ? (
        <g>
          {[[120, 60], [260, 120], [420, 40], [560, 90], [700, 30], [860, 140], [940, 70], [330, 200], [80, 180]].map(([x, y], i) => (
            <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r={i % 3 ? 1.8 : 2.8} fill="#fff" />
          ))}
          <mask id="moon-cut">
            <rect width="1000" height="360" fill="#fff" />
            <circle cx="594" cy="72" r="30" fill="#000" />
          </mask>
          <circle cx="580" cy="84" r="90" fill="url(#glow)" />
          <circle cx="580" cy="84" r="34" fill="var(--sun)" mask="url(#moon-cut)" />
        </g>
      ) : (
        <g>
          <circle cx="580" cy="84" r="110" fill="url(#glow)" />
          <circle cx="580" cy="84" r="40" fill="var(--sun)" />
        </g>
      )}

      <g fill="var(--cloud)" opacity={night ? 0.25 : 0.9}>
        <g className="cloud">
          <ellipse cx="200" cy="90" rx="60" ry="22" />
          <ellipse cx="235" cy="75" rx="38" ry="26" />
          <ellipse cx="170" cy="80" rx="28" ry="18" />
        </g>
        <g className="cloud c2">
          <ellipse cx="620" cy="60" rx="50" ry="18" />
          <ellipse cx="648" cy="48" rx="30" ry="20" />
        </g>
      </g>

      <path d="M0 300 C 160 240, 320 250, 480 285 C 640 320, 800 230, 1000 260 L1000 360 L0 360 Z" fill="var(--hill-back)" />
      <path d="M0 330 C 200 290, 420 300, 600 320 C 760 338, 880 300, 1000 310 L1000 360 L0 360 Z" fill="var(--hill-front)" />
      {/* arbolitos */}
      <g>
        <rect x="905" y="262" width="6" height="22" rx="3" fill="#8a5a3c" />
        <circle cx="908" cy="252" r="18" fill="var(--grass)" />
        <rect x="440" y="290" width="6" height="18" rx="3" fill="#8a5a3c" />
        <circle cx="443" cy="282" r="14" fill="var(--grass)" />
      </g>
    </svg>
  )
}
