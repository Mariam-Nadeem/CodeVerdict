import { marked } from 'marked'

export type HtmlSanitizer = (html: string) => string
export type StatementMode = 'write' | 'preview'

export type StatementViewModel =
  | { mode: 'write'; source: string }
  | { mode: 'preview'; html: string; isEmpty: boolean }

export function renderMarkdownPreview(markdown: string, sanitize: HtmlSanitizer) {
  const renderedHtml = marked.parse(markdown, { async: false })
  return sanitize(renderedHtml)
}

export function getStatementViewModel(
  mode: StatementMode,
  source: string,
  sanitizedHtml: string,
): StatementViewModel {
  if (mode === 'write') return { mode, source }
  return { mode, html: sanitizedHtml, isEmpty: source.trim().length === 0 }
}
