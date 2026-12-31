export function compactIdentifier(value: string, visible = 8) {
  if (value.length <= visible + 5) return value
  return `${value.slice(0, visible)}…${value.slice(-4)}`
}

const localTime = new Intl.DateTimeFormat(undefined, {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
})

export function formatDate(value: string) {
  const time = Date.parse(value)
  return Number.isFinite(time) ? localTime.format(time) : 'Unavailable'
}

export function countdown(seconds: number) {
  const hh = Math.floor(seconds / 3600)
  const mm = Math.floor(seconds / 60) % 60
  return [hh, mm, seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

export function urgency(seconds: number) {
  return seconds <= 60 ? 'critical' : seconds <= 300 ? 'warning' : 'normal'
}
