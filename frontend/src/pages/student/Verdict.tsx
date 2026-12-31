export function Verdict({ value }: { value: string }) {
  const tone = /^accepted$/i.test(value) ? 'success'
    : /pending|queued|running|waiting/i.test(value) ? 'info'
    : /wrong|error|limit|failed/i.test(value) ? 'error' : 'neutral'
  return <span className="verdict" data-tone={tone}>{value.replaceAll('_', ' ')}</span>
}
