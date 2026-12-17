// Sonidos de cuento de hadas, generados con Web Audio (sin archivos).
// Campanitas con reverberación suave, arpa, pasar página. Opcionales y discretos.
let ctx: AudioContext | null = null
let bus: GainNode | null = null
let muted = localStorage.getItem('taskit-muted') === '1'
const listeners = new Set<(m: boolean) => void>()

export const isMuted = () => muted
export function setMuted(m: boolean) {
  muted = m
  localStorage.setItem('taskit-muted', m ? '1' : '0')
  listeners.forEach((f) => f(m))
}
export function onMuteChange(f: (m: boolean) => void) { listeners.add(f); return () => { listeners.delete(f) } }

/** Reverberación generada: hace que todo suene "en un salón encantado" */
function makeReverb(c: AudioContext, seconds = 2.4) {
  const len = c.sampleRate * seconds
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
  }
  const conv = c.createConvolver(); conv.buffer = buf
  return conv
}

function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    bus = ctx.createGain(); bus.gain.value = 0.9
    const dry = ctx.createGain(); dry.gain.value = 0.75
    const wet = ctx.createGain(); wet.gain.value = 0.35
    const rev = makeReverb(ctx)
    bus.connect(dry).connect(ctx.destination)
    bus.connect(rev).connect(wet).connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { c: ctx, out: bus! }
}

/** Campana: fundamental + parciales inarmónicos que se apagan rápido */
function bell(freq: number, at: number, gain: number, dur = 1.4) {
  const { c, out } = audio(); const t0 = c.currentTime + at
  for (const [mult, g, d] of [[1, 1, 1], [2.76, 0.35, 0.5], [5.4, 0.15, 0.25], [2, 0.2, 0.7]] as const) {
    const o = c.createOscillator(); const v = c.createGain()
    o.type = 'sine'; o.frequency.setValueAtTime(freq * mult, t0)
    o.detune.setValueAtTime((Math.random() - 0.5) * 8, t0)
    v.gain.setValueAtTime(0, t0)
    v.gain.linearRampToValueAtTime(gain * g, t0 + 0.004)
    v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * d)
    o.connect(v).connect(out); o.start(t0); o.stop(t0 + dur * d + 0.05)
  }
}

/** Cuerda de arpa: triángulo con caída rápida y brillo */
function pluck(freq: number, at: number, gain: number) {
  const { c, out } = audio(); const t0 = c.currentTime + at
  const o = c.createOscillator(); const f = c.createBiquadFilter(); const v = c.createGain()
  o.type = 'triangle'; o.frequency.setValueAtTime(freq, t0)
  f.type = 'lowpass'; f.frequency.setValueAtTime(freq * 6, t0); f.frequency.exponentialRampToValueAtTime(freq * 1.5, t0 + 0.6)
  v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(gain, t0 + 0.005); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2)
  o.connect(f).connect(v).connect(out); o.start(t0); o.stop(t0 + 1.3)
}

/** Ruido filtrado: hojas de papel que pasan */
function rustle(at: number, dur: number, gain: number, from = 900, to = 3200) {
  const { c, out } = audio(); const t0 = c.currentTime + at
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.random())
  const src = c.createBufferSource(); src.buffer = buf
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8
  bp.frequency.setValueAtTime(from, t0); bp.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  const v = c.createGain()
  v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(gain, t0 + dur * 0.3); v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(bp).connect(v).connect(out); src.start(t0)
}

/** Golpe grave y seco del sello: seno de 180 a 70 Hz en 140 ms */
function thud(at: number, gain = 0.32) {
  const { c } = audio(); const t0 = c.currentTime + at
  const o = c.createOscillator(); const v = c.createGain()
  o.type = 'sine'; o.frequency.setValueAtTime(180, t0); o.frequency.exponentialRampToValueAtTime(70, t0 + 0.14)
  v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(gain, t0 + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16)
  o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + 0.2)
}

const play = (f: () => void) => { if (muted) return; try { f() } catch { /* audio bloqueado */ } }
// Escala pentatónica mayor (suena "mágica" en cualquier orden)
const PENTA = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637]

/** Completar: cae el sello (golpe seco) y suenan dos campanitas */
export const playComplete = () => play(() => {
  thud(0.12)
  bell(1318.5, 0.16, 0.04, 1.2); bell(1760, 0.24, 0.035, 1.4)
})
/** Guardar / crear: pluck de arpa doble */
export const playConfirm = () => play(() => { pluck(784, 0, 0.08); pluck(1175, 0.07, 0.06) })
/** Desmarcar: campanita grave */
export const playUncheck = () => play(() => bell(659.3, 0, 0.03, 0.8))
/** Área o día completos: cascada de destellos + acorde */
export const playAllDone = () => play(() => {
  thud(0.12, 0.4)
  PENTA.forEach((f, i) => bell(f, 0.2 + i * 0.055, 0.03, 1.8))
  ;[523.3, 659.3, 784].forEach((f) => pluck(f, 0.5, 0.05))
})
/** Borrar: arpa descendente, suave */
export const playDelete = () => play(() => { pluck(587.3, 0, 0.05); pluck(440, 0.08, 0.04) })
/** Sacar un libro del estante: roce de madera + nota */
export const playBookPull = () => play(() => { rustle(0, 0.22, 0.05, 400, 900); pluck(392, 0.05, 0.05) })
/** Abrir el libro: glissando de arpa + página que pasa */
export const playBookOpen = () => play(() => {
  ;[523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5].forEach((f, i) => pluck(f, i * 0.045, 0.045))
  rustle(0.18, 0.45, 0.07)
  bell(2093, 0.5, 0.025, 2)
})
/** Cambiar de pantalla: página que pasa */
export const playPage = () => play(() => rustle(0, 0.32, 0.035, 1200, 3800))
