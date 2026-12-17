export const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s: string) => new Date(s + 'T00:00')
export const todayIso = () => iso(new Date())
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
export const daysUntil = (s: string) => Math.round((parse(s).getTime() - parse(todayIso()).getTime()) / 86400000)
export const startOfWeek = (s: string) => { const d = parse(s); const off = (d.getDay() + 6) % 7; d.setDate(d.getDate() - off); return iso(d) }

export function relative(s: string) {
  const n = daysUntil(s)
  if (n === 0) return 'Hoy'
  if (n === 1) return 'Mañana'
  if (n === -1) return 'Ayer'
  if (n > 1 && n < 7) return parse(s).toLocaleDateString('es-MX', { weekday: 'long' })
  return parse(s).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '')
}

/** "Faltan 3 días", "Vence hoy", "Venció hace 2 días" */
export function remaining(s: string) {
  const n = daysUntil(s)
  if (n === 0) return 'Hoy'
  if (n === 1) return '1 día'
  if (n > 1) return `${n} días`
  return n === -1 ? 'Venció ayer' : `Venció hace ${-n} días`
}

export const longDate = (s: string) =>
  parse(s).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

export const monthTitle = (s: string) =>
  parse(s).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })

export const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
