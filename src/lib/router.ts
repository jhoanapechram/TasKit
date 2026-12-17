import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { playPage } from './sound'
import { reduced } from './sparkle'

export type Route =
  | { name: 'home' }
  | { name: 'calendar' }
  | { name: 'tasks' }
  | { name: 'areas' }
  | { name: 'area'; id: string }

function parseHash(): Route {
  const h = location.hash.replace(/^#\/?/, '')
  const [a, b] = h.split('/')
  if (a === 'calendario') return { name: 'calendar' }
  if (a === 'tareas') return { name: 'tasks' }
  if (a === 'areas' && b) return { name: 'area', id: b }
  if (a === 'areas') return { name: 'areas' }
  return { name: 'home' }
}

export const href = (r: Route) =>
  r.name === 'home' ? '#/' : r.name === 'calendar' ? '#/calendario' : r.name === 'tasks' ? '#/tareas' : r.name === 'areas' ? '#/areas' : `#/areas/${r.id}`

let skipTransition = false
/** Navega; con transition=false no hace la transición de página (p. ej. tras abrir un libro) */
export function navigate(r: Route, transition = true) {
  if (!transition) skipTransition = true
  location.hash = href(r)
}

export function useRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const f = () => {
      const next = parseHash()
      const apply = () => { flushSync(() => setRoute(next)); window.scrollTo({ top: 0 }) }
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
      if (!skipTransition && doc.startViewTransition && !reduced()) { playPage(); doc.startViewTransition(apply) }
      else apply()
      skipTransition = false
    }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return route
}
