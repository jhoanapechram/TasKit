export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Destellos dorados */
export function sparkleAt(x: number, y: number, n = 14) {
  if (reduced()) return
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span')
    s.className = 'sparkle'
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 70
    s.style.left = `${x}px`; s.style.top = `${y}px`
    s.style.setProperty('--dx', `${Math.cos(a) * d}px`); s.style.setProperty('--dy', `${Math.sin(a) * d}px`)
    s.style.setProperty('--s', `${0.5 + Math.random() * 0.8}`)
    s.style.animationDelay = `${Math.random() * 120}ms`
    document.body.appendChild(s)
    setTimeout(() => s.remove(), 1300)
  }
}

