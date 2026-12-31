const channel = 'codeverdict-session'

export function announceSessionChange() {
  if (typeof window === 'undefined' || !window.BroadcastChannel) return
  const events = new BroadcastChannel(channel)
  events.postMessage('refresh')
  events.close()
}

export function watchSession(recheck: () => void) {
  const events = window.BroadcastChannel ? new BroadcastChannel(channel) : null
  if (events) events.onmessage = recheck
  function visible() {
    if (!document.hidden) recheck()
  }
  function restored(event: PageTransitionEvent) {
    if (event.persisted) recheck()
  }
  document.addEventListener('visibilitychange', visible)
  window.addEventListener('pageshow', restored)
  return () => {
    events?.close()
    document.removeEventListener('visibilitychange', visible)
    window.removeEventListener('pageshow', restored)
  }
}
