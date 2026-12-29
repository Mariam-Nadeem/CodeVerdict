import { useEffect, useState } from 'react'

export function tokenFromFragment(hash: string) {
  return new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash).get('token') ?? ''
}

export function useUrlFragmentToken() {
  const [link, setLink] = useState(() => ({
    token: typeof window === 'undefined' ? '' : tokenFromFragment(window.location.hash),
    revision: 0,
  }))

  useEffect(() => {
    const pathname = window.location.pathname
    const scrubFragment = () => {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      )
    }
    const hasToken = () => new URLSearchParams(window.location.hash.slice(1)).has('token')
    if (hasToken()) scrubFragment()

    const readReplacement = () => {
      if (window.location.pathname !== pathname || !hasToken()) return
      const token = tokenFromFragment(window.location.hash)
      scrubFragment()
      setLink((previous) => ({ token, revision: previous.revision + 1 }))
    }
    window.addEventListener('hashchange', readReplacement)
    return () => window.removeEventListener('hashchange', readReplacement)
  }, [])

  return link
}
