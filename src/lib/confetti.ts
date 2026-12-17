// Confeti ligero en canvas, sin dependencias.
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type P = { x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number; color: string; life: number }

export function burst(x: number, y: number, opts: { count?: number; colors?: string[]; spread?: number } = {}) {
  if (reduced()) return
  const { count = 18, colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#0ea5e9'], spread = 1 } = opts
  const canvas = document.createElement('canvas')
  const dpr = window.devicePixelRatio || 1
  canvas.width = innerWidth * dpr
  canvas.height = innerHeight * dpr
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '50' })
  document.body.appendChild(canvas)
  const g = canvas.getContext('2d')!
  g.scale(dpr, dpr)

  const ps: P[] = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2
    const s = (2 + Math.random() * 4) * spread
    return {
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2 * spread,
      r: 2 + Math.random() * 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      color: colors[Math.floor(Math.random() * colors.length)], life: 1,
    }
  })

  const step = () => {
    g.clearRect(0, 0, innerWidth, innerHeight)
    let alive = false
    for (const p of ps) {
      p.vy += 0.18
      p.vx *= 0.98
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      p.life -= 0.018
      if (p.life <= 0) continue
      alive = true
      g.save()
      g.globalAlpha = Math.min(1, p.life * 1.5)
      g.translate(p.x, p.y)
      g.rotate(p.rot)
      g.fillStyle = p.color
      g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r)
      g.restore()
    }
    if (alive) requestAnimationFrame(step)
    else canvas.remove()
  }
  requestAnimationFrame(step)
}

/** Lluvia de confeti para cuando se termina un área */
export function celebrate(colors?: string[]) {
  burst(innerWidth / 2, innerHeight / 3, { count: 120, colors, spread: 2.2 })
}
