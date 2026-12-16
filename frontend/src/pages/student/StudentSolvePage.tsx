import Editor from '@monaco-editor/react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

const supportedLanguages = [
  { label: 'Python', monaco: 'python' },
  { label: 'C++', monaco: 'cpp' },
  { label: 'JavaScript', monaco: 'javascript' },
] as const

export function StudentSolvePage() {
  const { testId, problemId } = useParams<{ testId: string; problemId: string }>()
  const [language, setLanguage] = useState('')
  const [source, setSource] = useState('')
  const [customInput, setCustomInput] = useState('')
  const selectedLanguage = supportedLanguages.find((item) => item.label === language)

  return (
    <div className="page-stack student-solve-page">
      <PageHeading description="Solve with the approved code editor. Test and problem details require an active server-authorized session." eyebrow="Student solve view" title="Solve problem" />
      <div className="student-integration-notice" role="status">
        Test {testId} · Problem {problemId}. Statement, public examples, starter code, deadline and attempt state are not loaded. Code below stays only in this page and will be lost when you leave.
      </div>
      <div className="student-solve-grid">
        <Card className="student-problem-card">
          <h2>Problem statement</h2>
          <p>Authorized statement and public example pairs appear here after test membership and problem access are verified by the server.</p>
          <div className="student-resource-empty"><h3>No problem data loaded</h3><p>Hidden test inputs and expected outputs are never rendered in the student solve view.</p></div>
        </Card>
        <Card className="student-code-card">
          <div className="student-editor-toolbar">
            <FormField id="student-language" label="Programming language">
              <select id="student-language" onChange={(event) => setLanguage(event.currentTarget.value)} value={language}>
                <option value="">Select language</option>
                {supportedLanguages.map((item) => <option key={item.label} value={item.label}>{item.label}</option>)}
              </select>
            </FormField>
            <span className="role-badge">Editor state: page only</span>
          </div>
          <div aria-label="Student code editor" className="student-monaco-frame">
            <Editor
              height="min(58vh, 38rem)"
              language={selectedLanguage?.monaco ?? 'plaintext'}
              onChange={(value) => setSource(value ?? '')}
              options={{
                ariaLabel: 'Student source code editor',
                automaticLayout: true,
                fontSize: 14,
                minimap: { enabled: false },
                readOnly: false,
                scrollBeyondLastLine: false,
                tabSize: 4,
              }}
              theme="vs"
              value={source}
            />
          </div>
          <p className="form-field__message">Local editing only. No autosave or server draft was created.</p>
          <FormField id="student-custom-input" label="Custom input (optional)" hint="This input is not sent anywhere in the current frontend-only build.">
            <textarea id="student-custom-input" onChange={(event) => setCustomInput(event.currentTarget.value)} rows={4} value={customInput} />
          </FormField>
          <div className="student-solve-actions">
            <Button disabled title="Execution API is not integrated" type="button" variant="secondary">Run public cases — unavailable</Button>
            <Button disabled title="Submission API is not integrated" type="button">Submit solution — unavailable</Button>
          </div>
          <p className="form-field__message">Run and submit results are not simulated. {source.length} source characters are currently held in memory.</p>
        </Card>
      </div>
    </div>
  )
}
