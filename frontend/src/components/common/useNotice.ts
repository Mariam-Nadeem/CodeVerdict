import { createContext, useContext } from 'react'

export type Tone = 'info' | 'warning' | 'success' | 'error'
export const NoticeContext = createContext<(tone: Tone, message: string) => void>(() => {})
export function useNotice() {
  return useContext(NoticeContext)
}
export const actionError = 'Could not confirm this action. Review the details on the page.'
