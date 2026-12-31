import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { NoticeContext, type Tone } from './useNotice'

type Notice = { id: number; tone: Tone; message: string }
const icons = { info: 'i', warning: '!', success: '✓', error: '×' }

function Toast({ item, remove }: { item: Notice; remove: (id: number) => void }) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const timeout = window.setTimeout(() => remove(item.id), 6500)
    return () => window.clearTimeout(timeout)
  }, [item, paused, remove])
  return <div className="cv-toast" data-tone={item.tone}
    onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <strong aria-hidden="true">{icons[item.tone]}</strong>
    <span role={item.tone === 'error' ? 'alert' : 'status'}>{item.message}</span>
    <button aria-label="Dismiss notification" onClick={() => remove(item.id)}>×</button>
  </div>
}

export function Notifications({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Notice[]>([])
  const sequence = useRef(0)
  const remove = useCallback((id: number) => setItems(list => list.filter(item => item.id !== id)), [])
  const notify = useCallback((tone: Tone, message: string) => {
    const item = { id: ++sequence.current, tone, message }
    setItems(list => [...list.filter(old => old.message !== message).slice(-2), item])
  }, [])
  return <NoticeContext.Provider value={notify}>
    {children}
    <aside aria-label="Notifications" className="cv-notices">
      {items.map(item => <Toast key={item.id} item={item} remove={remove} />)}
    </aside>
  </NoticeContext.Provider>
}
