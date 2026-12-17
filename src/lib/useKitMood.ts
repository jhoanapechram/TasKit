import { useCallback, useEffect, useState } from 'react'
import type { Mood } from '../components/Kit'

const LAST_DONE = 'taskit-last-done'
const LAST_CHANGE = 'taskit-last-change'
const HAPPY_FOR = 3 * 60 * 60 * 1000   // feliz 3 h después de completar algo
const SAD_AFTER = 12 * 60 * 60 * 1000  // triste si no hay cambios en 12 h

const read = (k: string) => Number(localStorage.getItem(k) ?? 0)

function compute(pending: number, total: number): Mood {
  const t = Date.now()
  if (total > 0 && pending === 0) return 'happy'
  if (t - read(LAST_DONE) < HAPPY_FOR) return 'happy'
  if (pending > 0 && t - read(LAST_CHANGE) > SAD_AFTER) return 'sad'
  return 'calm'
}

/** Estado de ánimo de Kit según la actividad: feliz al completar, triste si no hay cambios. */
export function useKitMood(pending: number, total: number) {
  const [tick, setTick] = useState(0)
  const [celebrating, setCelebrating] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 60_000)
    return () => clearInterval(id)
  }, [])

  const noteChange = useCallback(() => {
    localStorage.setItem(LAST_CHANGE, String(Date.now()))
    setTick((n) => n + 1)
  }, [])

  const noteDone = useCallback(() => {
    localStorage.setItem(LAST_DONE, String(Date.now()))
    localStorage.setItem(LAST_CHANGE, String(Date.now()))
    setCelebrating(true)
    setTimeout(() => setCelebrating(false), 2600)
  }, [])

  void tick
  const mood: Mood = celebrating ? 'celebrate' : compute(pending, total)
  return { mood, noteChange, noteDone }
}

export function kitLine(mood: Mood, pending: number, total: number) {
  if (total === 0) return '¡Hola! Soy Kit. Crea un área y tu primera tarea.'
  switch (mood) {
    case 'celebrate': return '¡Miau! ¡Bien hecho!'
    case 'happy': return pending === 0 ? 'Todo al día. Estoy feliz.' : `¡Vamos bien! Quedan ${pending}.`
    case 'sad': return 'Hace rato no avanzamos… ¿completamos una?'
    default: return pending === 1 ? 'Te queda 1 tarea. ¡Tú puedes!' : `Tienes ${pending} tareas pendientes.`
  }
}
