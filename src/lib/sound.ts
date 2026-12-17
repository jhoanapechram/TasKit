// Sonidos generados con Web Audio: no hace falta descargar archivos.
let ctx: AudioContext | null = null
let muted = localStorage.getItem('taskit-muted') === '1'

export const isMuted = () => muted
export function setMuted(m: boolean) {
  muted = m
  localStorage.setItem('taskit-muted', m ? '1' : '0')
}

function audio() {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, dur: number, gain = 0.18, type: OscillatorType = 'sine') {
  const c = audio()
  const t0 = c.currentTime + start
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

function play(fn: () => void) {
  if (muted) return
  try { fn() } catch { /* el navegador puede bloquear el audio; no pasa nada */ }
}

/** Tarea completada: dos notas brillantes ascendentes */
export const playComplete = () => play(() => {
  tone(880, 0, 0.25, 0.16)
  tone(1318.5, 0.08, 0.45, 0.14)
  tone(2637, 0.08, 0.2, 0.03, 'triangle')
})

/** Tarea desmarcada: nota suave descendente */
export const playUncheck = () => play(() => tone(440, 0, 0.18, 0.08, 'triangle'))

/** Tarea agregada: "pop" corto */
export const playAdd = () => play(() => {
  const c = audio()
  const t0 = c.currentTime
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.frequency.setValueAtTime(320, t0)
  osc.frequency.exponentialRampToValueAtTime(720, t0 + 0.08)
  g.gain.setValueAtTime(0.14, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12)
  osc.connect(g).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + 0.15)
})

/** Área terminada: acorde arpegiado */
export const playAllDone = () => play(() => {
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.7, 0.12))
})
