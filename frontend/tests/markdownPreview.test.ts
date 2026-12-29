import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getStatementViewModel, renderMarkdownPreview } from '../src/pages/teacher/markdownPreview.ts'

describe('Markdown preview rendering', () => {
  it('renders headings, emphasis, paragraphs, lists, and code instead of raw Markdown', () => {
    const markdown = [
      '# Problem title',
      '',
      'A **bold** and *italic* paragraph with `inlineCode`.',
      '',
      '- First bullet',
      '- Second bullet',
      '',
      '1. First step',
      '2. Second step',
      '',
      '```js',
      'const answer = 42',
      '```',
    ].join('\n')
    const result = renderMarkdownPreview(markdown, (html) => html)

    assert.match(result, /<h1>Problem title<\/h1>/)
    assert.match(result, /<strong>bold<\/strong>/)
    assert.match(result, /<em>italic<\/em>/)
    assert.match(result, /<p>A /)
    assert.match(result, /<ul>[\s\S]*<li>First bullet<\/li>/)
    assert.match(result, /<ol>[\s\S]*<li>First step<\/li>/)
    assert.match(result, /<code>inlineCode<\/code>/)
    assert.match(result, /<pre><code class="language-js">const answer = 42/)
    assert.doesNotMatch(result, /\*\*bold\*\*|`inlineCode`/)
  })

  it('passes parsed HTML through the supplied sanitizer and displays its returned result', () => {
    const unsafeMarkdown = '# Preview title'
    let sanitizerWasCalled = false

    const result = renderMarkdownPreview(unsafeMarkdown, (html) => {
      sanitizerWasCalled = true
      assert.match(html, /<h1>Preview title<\/h1>/)
      return '<p>Sanitized preview</p>'
    })

    assert.equal(sanitizerWasCalled, true)
    assert.equal(result, '<p>Sanitized preview</p>')
  })

  it('removes unsafe raw HTML through the supplied sanitizer', () => {
    const unsafeMarkdown = '<script>alert("x")</script>\n\nSafe paragraph'
    const result = renderMarkdownPreview(unsafeMarkdown, (html) =>
      html.replace(/<script>[\s\S]*?<\/script>/, ''),
    )

    assert.doesNotMatch(result, /<script>/)
    assert.match(result, /<p>Safe paragraph<\/p>/)
  })

  it('passes nested-form template-expression payloads through the sanitizer boundary', () => {
    const payload = '<form><input name="x">{{7*7}}</form>\n\nSafe **Markdown**'
    let received = ''
    const result = renderMarkdownPreview(payload, (html) => {
      received = html
      return html.replace(/<form>[\s\S]*?<\/form>/g, '')
    })

    assert.match(received, /<form>[\s\S]*\{\{7\*7\}\}[\s\S]*<\/form>/)
    assert.doesNotMatch(result, /<form>|<input|\{\{7\*7\}\}/)
    assert.match(result, /<strong>Markdown<\/strong>/)
  })

  it('switches between editor and read-only preview models without changing the Markdown source', () => {
    const source = '# Keep this source\n\n**bold** text'
    const renderedHtml = '<h1>Keep this source</h1><p><strong>bold</strong> text</p>'

    const writeView = getStatementViewModel('write', source, renderedHtml)
    assert.deepEqual(writeView, { mode: 'write', source })

    const previewView = getStatementViewModel('preview', source, renderedHtml)
    assert.deepEqual(previewView, { mode: 'preview', html: renderedHtml, isEmpty: false })
    assert.equal('source' in previewView, false)

    const returnedWriteView = getStatementViewModel('write', source, renderedHtml)
    assert.deepEqual(returnedWriteView, { mode: 'write', source })
  })

  it('marks blank and whitespace-only source as an empty preview', () => {
    assert.deepEqual(getStatementViewModel('preview', '', ''), {
      mode: 'preview',
      html: '',
      isEmpty: true,
    })
    assert.equal(getStatementViewModel('preview', '  \n  ', '<p> </p>').isEmpty, true)
  })
})
