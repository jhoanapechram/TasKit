import { useEffect, useState } from 'react'

export type Theme = 'day' | 'night'

function initial(): Theme {
  const saved = localStorage.getItem('taskit-theme')
  if (saved === 'day' || saved === 'night') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'night')
    localStorage.setItem('taskit-theme', theme)
  }, [theme])
  return [theme, setTheme] as const
}
