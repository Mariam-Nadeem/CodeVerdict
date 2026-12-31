import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

// Only mounted for the current account. Never persist searches or student data on disk.
export const FilterContext = createContext<Map<string, unknown> | null>(null)

export function useWorkspaceFilter<T>(field: string, initial: T, override?: T) {
  const cache = useContext(FilterContext)
  const location = useLocation()
  const key = JSON.stringify([location.pathname, field])
  const [value, setValue] = useState<T>(() => override ?? (cache?.has(key) ? cache.get(key) as T : initial))
  useEffect(() => { cache?.set(key, value) }, [key, cache, value])
  return [value, setValue] as const
}
