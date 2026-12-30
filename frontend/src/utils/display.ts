export function compactIdentifier(value: string, visible = 8) {
  if (value.length <= visible + 5) return value
  return `${value.slice(0, visible)}…${value.slice(-4)}`
}
