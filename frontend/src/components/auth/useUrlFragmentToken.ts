import { useEffect, useState } from 'react'

export function tokenFromFragment(hash: string) {
  return new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash).get('token') ?? ''
}

export function useUrlFragmentToken() {
  const [token] = useState(() => {
    if (typeof window === 'undefined') return ''
    return tokenFromFragment(window.location.hash)
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return
    const params = new URLSearchParams(window.location.hash.slice(1))
    if (!params.has('token')) return
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}`,
    )
  }, [])

  return token
}
