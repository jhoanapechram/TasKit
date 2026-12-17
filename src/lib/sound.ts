// Sonidos discretos generados con Web Audio (sin archivos). Opcionales.
let ctx: AudioContext | null = null
let muted = localStorage.getItem('taskit-muted') === '1'
const listeners = new Set<(m: boolean) => void>()

export const isMuted = () => muted
export function setMuted(m: boolean) {
  muted = m
  localStorage.setItem('taskit-muted', m ? '1' : '0')
  listeners.forEach((f) => f(m))
}
export function onMuteChange(f: (m: boolean) => void) { listeners.add(f); return () => { listeners.delete(f) } }

function audio() {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, at: number, dur: number, gain: number, type: OscillatorType = 'sine') {
  const c = audio(); const t0 = c.currentTime + at
  const o = c.createOscillator(); const g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t0)
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05)
}
const play = (f: () => void) => { if (muted) return; try { f() } catch { /* audio bloqueado */ } }

/** Completar: campanita tipo "rin" (cuenco japonés), suave y breve */
export const playComplete = () => play(() => {
  tone(1046.5, 0, 1.1, 0.07)
  tone(2093, 0, 0.6, 0.025)
  tone(2793, 0.005, 0.35, 0.012)
})
/** Confirmar / guardar: toque de madera */
export const playConfirm = () => play(() => { tone(740, 0, 0.09, 0.06, 'triangle'); tone(1480, 0, 0.05, 0.02) })
/** Desmarcar */
export const playUncheck = () => play(() => tone(523, 0, 0.16, 0.04, 'triangle'))
/** Área o día completo: dos campanitas */
export const playAllDone = () => play(() => { tone(784, 0, 1.2, 0.06); tone(1175, 0.14, 1.4, 0.05); tone(1568, 0.28, 1.4, 0.035) })
/** Borrar: nota grave muy corta */
export const playDelete = () => play(() => tone(330, 0, 0.14, 0.04, 'triangle'))
