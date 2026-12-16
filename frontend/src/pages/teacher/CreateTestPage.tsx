import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { isValidTestWindow, testJoinModes } from './testPageModel'

const availableLanguages = ['Python', 'C++', 'JavaScript'] as const
type JoinMode = (typeof testJoinModes)[number] | ''

export function CreateTestPage() {
  const [title, setTitle] = useState('')
  const [selectedProblemIds, setSelectedProblemIds] = useState<string[]>([])
  const [opensAt, setOpensAt] = useState('')
  const [closesAt, setClosesAt] = useState('')
  const [durationSeconds, setDurationSeconds] = useState('')
  const [languages, setLanguages] = useState<string[]>([])
  const [scoring, setScoring] = useState<'partial' | 'allOrNothing' | ''>('')
  const [selection, setSelection] = useState<'best' | 'last' | ''>('')
  const [wrongPenalty, setWrongPenalty] = useState('')
  const [joinMode, setJoinMode] = useState<JoinMode>('')
  const [accessCode, setAccessCode] = useState('')
  const [joinPassword, setJoinPassword] = useState('')
  const [standingsEnabled, setStandingsEnabled] = useState<'yes' | 'no' | ''>('')
  const [allowAiFeedback, setAllowAiFeedback] = useState<'yes' | 'no' | ''>('')

  const validWindow = isValidTestWindow(opensAt, closesAt)
  const usesCodeJoin = joinMode === 'Code' || joinMode === 'Both'

  function toggleLanguage(language: string) {
    setLanguages((current) => current.includes(language)
      ? current.filter((item) => item !== language)
      : [...current, language])
  }

  return (
    <div className="page-stack create-test-page">
      <PageHeading
        actions={<Link className="ui-button ui-button--secondary" to="/teacher/tests">Back to Tests</Link>}
        description="Configure the test structure and participation options. This page does not save or publish tests."
        eyebrow="Teacher authoring"
        title="Create Test"
      />

      <div className="test-configuration-notice" role="status">
        <strong>Frontend configuration only.</strong> Saving and publishing will be available after backend integration.
      </div>

      <form className="create-test-form" onSubmit={(event) => event.preventDefault()}>
        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 1</p><h2>Test details</h2><span>Set a title and choose published problem versions.</span></div>
          <FormField id="test-title" label="Test title" hint="Give this test a clear title for staff and participants.">
            <input autoComplete="off" id="test-title" onChange={(event) => setTitle(event.currentTarget.value)} placeholder="Enter a test title" value={title} />
          </FormField>
          <div className="form-field">
            <label className="form-field__label" htmlFor="test-problems">Published problem versions</label>
            <select aria-describedby="test-problems-description" disabled id="test-problems" multiple onChange={(event) => setSelectedProblemIds(Array.from(event.currentTarget.selectedOptions, (option) => option.value))} value={selectedProblemIds}>
              <option value="">No published problem versions are available</option>
            </select>
            <p className="form-field__message" id="test-problems-description">Published problem versions will be selectable when backend data is connected. Hidden cases and expected outputs are not exposed here.</p>
          </div>
          <fieldset className="test-form-subsection">
            <legend>Per-problem submission caps</legend>
            {selectedProblemIds.length ? selectedProblemIds.map((problemId) => (
              <FormField id={`test-cap-${problemId}`} key={problemId} label={`Submission cap for ${problemId}`}>
                <input min="1" type="number" />
              </FormField>
            )) : <p className="form-field__message">Select published problem versions to configure a cap for each one.</p>}
          </fieldset>
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 2</p><h2>Schedule and languages</h2><span>Set the availability window, duration and supported languages.</span></div>
          <div className="test-form-grid">
            <FormField error={!validWindow ? 'Opening time must be before closing time.' : undefined} id="test-opens-at" label="Opens at" hint="Uses your browser’s local date and time.">
              <input aria-invalid={!validWindow || undefined} id="test-opens-at" onChange={(event) => setOpensAt(event.currentTarget.value)} type="datetime-local" value={opensAt} />
            </FormField>
            <FormField error={!validWindow ? 'Closing time must be after opening time.' : undefined} id="test-closes-at" label="Closes at" hint="Uses your browser’s local date and time.">
              <input aria-invalid={!validWindow || undefined} id="test-closes-at" onChange={(event) => setClosesAt(event.currentTarget.value)} type="datetime-local" value={closesAt} />
            </FormField>
          </div>
          <div className="test-form-grid">
            <FormField id="test-duration" label="Test duration (seconds)" hint="Enter a positive duration in seconds.">
              <input id="test-duration" min="1" onChange={(event) => setDurationSeconds(event.currentTarget.value)} placeholder="Duration in seconds" type="number" value={durationSeconds} />
            </FormField>
            <FormField id="test-wrong-penalty" label="Wrong-attempt penalty (optional)" hint="Optional fixed points deducted for qualifying wrong attempts; exact qualification rules remain under clarification.">
              <input id="test-wrong-penalty" min="0" onChange={(event) => setWrongPenalty(event.currentTarget.value)} placeholder="No penalty configured" step="any" type="number" value={wrongPenalty} />
            </FormField>
          </div>
          <fieldset className="test-form-subsection">
            <legend>Allowed programming languages</legend>
            <p className="form-field__message">Available choices reflect the current design register.</p>
            <div className="test-choice-grid">{availableLanguages.map((language) => (
              <label className="test-choice" key={language}><input checked={languages.includes(language)} onChange={() => toggleLanguage(language)} type="checkbox" value={language} /><span>{language}</span></label>
            ))}</div>
          </fieldset>
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 3</p><h2>Scoring and submission selection</h2><span>Choose how eligible submissions are scored and selected.</span></div>
          <fieldset className="test-form-subsection">
            <legend>Scoring mode</legend>
            <div className="test-choice-grid">
              <label className="test-choice"><input checked={scoring === 'partial'} name="scoring" onChange={() => setScoring('partial')} type="radio" value="partial" /><span>Partial</span></label>
              <label className="test-choice"><input checked={scoring === 'allOrNothing'} name="scoring" onChange={() => setScoring('allOrNothing')} type="radio" value="allOrNothing" /><span>All-or-Nothing</span></label>
            </div>
          </fieldset>
          <fieldset className="test-form-subsection">
            <legend>Submission selection</legend>
            <div className="test-choice-grid">
              <label className="test-choice"><input checked={selection === 'best'} name="selection" onChange={() => setSelection('best')} type="radio" value="best" /><span>Best</span></label>
              <label className="test-choice"><input checked={selection === 'last'} name="selection" onChange={() => setSelection('last')} type="radio" value="last" /><span>Last</span></label>
            </div>
          </fieldset>
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 4</p><h2>Participation and access</h2><span>Choose how participants access the test.</span></div>
          <FormField id="test-join-mode" label="Join mode" hint="Assigned, Code or Both are the agreed participation modes.">
            <select id="test-join-mode" onChange={(event) => setJoinMode(event.currentTarget.value as JoinMode)} value={joinMode}>
              <option value="">Choose a join mode</option>
              {testJoinModes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
            </select>
          </FormField>
          {usesCodeJoin ? (
            <div className="test-form-grid">
              <FormField id="test-access-code" label="Access code" hint="Code distribution and eligibility are enforced by the server after integration.">
                <input autoComplete="off" id="test-access-code" onChange={(event) => setAccessCode(event.currentTarget.value)} placeholder="Enter an access code" value={accessCode} />
              </FormField>
              <FormField id="test-join-password" label="Join password (optional)" hint="Password remains in this page’s memory only and is not sent or stored.">
                <input autoComplete="new-password" id="test-join-password" onChange={(event) => setJoinPassword(event.currentTarget.value)} type="password" value={joinPassword} />
              </FormField>
            </div>
          ) : null}
          {joinMode === 'Assigned' || joinMode === 'Both' ? (
            <div className="test-assignment-empty" role="status">
              <h3>Assigned students</h3>
              <p>Student records are unavailable until backend integration. No sample students are displayed or selectable.</p>
            </div>
          ) : null}
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 5</p><h2>Release and feedback settings</h2><span>These choices configure intent only; release operations remain backend-controlled.</span></div>
          <RadioChoiceGroup id="test-standings-enabled" label="Enable standings" value={standingsEnabled} onChange={setStandingsEnabled} />
          <RadioChoiceGroup id="test-ai-feedback" label="Allow AI feedback for students" value={allowAiFeedback} onChange={setAllowAiFeedback} />
        </Card>

        <div className="create-test-footer">
          <p>Configuration is held only in this page and is not saved. Backend integration is required before a test can be created or published.</p>
          <Button disabled type="button">Save test — unavailable</Button>
        </div>
      </form>
    </div>
  )
}

function RadioChoiceGroup({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: 'yes' | 'no' | ''
  onChange: (value: 'yes' | 'no') => void
}) {
  return (
    <fieldset className="test-form-subsection">
      <legend>{label}</legend>
      <div className="test-choice-grid">
        <label className="test-choice"><input checked={value === 'yes'} name={id} onChange={() => onChange('yes')} type="radio" value="yes" /><span>Enabled</span></label>
        <label className="test-choice"><input checked={value === 'no'} name={id} onChange={() => onChange('no')} type="radio" value="no" /><span>Disabled</span></label>
      </div>
    </fieldset>
  )
}
