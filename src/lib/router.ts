import { useEffect, useState } from 'react'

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

export function useRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const f = () => { setRoute(parseHash()); window.scrollTo({ top: 0 }) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return route
}
