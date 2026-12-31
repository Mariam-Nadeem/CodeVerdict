import { actionError, useNotice } from '../../components/common/useNotice'
import DOMPurify from 'dompurify'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { buildProblemPayload, createTeacherProblem, loadTeacherSettings, type TeacherLanguage, type TeacherSettings } from '../../api/teacherAuthoring'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import {
  addProblemTag,
  emptyProblemDetailsDraft,
  isProblemDifficulty,
  problemDifficulties,
  readProblemDetailsDraft,
  removeProblemTag,
  writeProblemDetailsDraft,
  type ProblemDetailsDraft,
} from './problemDetailsDraft'
import { getStatementViewModel, renderMarkdownPreview, type StatementMode } from './markdownPreview'
import {
  doJudgeWeightsSumTo100,
  emptyProblemEvaluationDraft,
  emptyProblemStarterDraft,
  problemComparisons,
  starterLanguages,
  type ProblemEvaluationDraft,
  type ProblemStarterDraft,
} from './problemConfiguration'
import { validateProblemWizardStep, type ProblemWizardErrors } from './problemWizardValidation'

const wizardSteps = [
  { title: 'Problem Details', description: 'Add the core description and input/output details for your problem.' },
  { title: 'Evaluation Settings', description: 'Set limits, marks, comparison behavior, and judging weights.' },
  { title: 'Starter Code', description: 'Provide starter code for the supported programming languages.' },
  { title: 'Review', description: 'Review the draft before saving. Verification and publication are separate steps.' },
] as const

const teacherLanguageCodes: Record<(typeof starterLanguages)[number], TeacherLanguage> = {
  Python: 'python',
  'C++': 'cpp',
  JavaScript: 'javascript',
}

function getDraftStorage() {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

export function CreateProblemPage() {
  const notify = useNotice()
  const navigate = useNavigate()
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [problemDetails, setProblemDetails] = useState<ProblemDetailsDraft>(() => {
    const storage = getDraftStorage()
    return storage ? readProblemDetailsDraft(storage) : { ...emptyProblemDetailsDraft, tags: [] }
  })
  const [draftPersistenceAvailable, setDraftPersistenceAvailable] = useState(() => Boolean(getDraftStorage()))
  const [tagFeedback, setTagFeedback] = useState('')
  const [statementView, setStatementView] = useState<StatementMode>('write')
  const [evaluation, setEvaluation] = useState<ProblemEvaluationDraft>({ ...emptyProblemEvaluationDraft })
  const [starters, setStarters] = useState<ProblemStarterDraft>({ ...emptyProblemStarterDraft })
  const saveLock = useRef(false)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [settings, setSettings] = useState<TeacherSettings | null>(null)
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [settingsError, setSettingsError] = useState('')
  const [wizardErrors, setWizardErrors] = useState<ProblemWizardErrors>({})

  useEffect(() => {
    const controller = new AbortController()

    loadTeacherSettings(controller.signal)
      .then(setSettings)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setSettingsError(error instanceof ApiError ? error.message : 'Could not load Teacher platform settings.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSettingsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const currentStep = wizardSteps[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === wizardSteps.length - 1
  const enabledStarterLanguages = settings
    ? starterLanguages.filter((language) => settings.enabledLanguages.includes(teacherLanguageCodes[language]))
    : []
  const payloadPreview = useMemo(
    () => settings ? buildProblemPayload(problemDetails, evaluation, starters, settings) : null,
    [settings, problemDetails, evaluation, starters],
  )
  const submittedPayload = payloadPreview && 'value' in payloadPreview ? payloadPreview.value : null

  const statementPreview = useMemo(
    () => renderMarkdownPreview(problemDetails.statementMarkdown, (html) => DOMPurify.sanitize(html)),
    [problemDetails.statementMarkdown],
  )
  const statementViewModel = useMemo(
    () => getStatementViewModel(statementView, problemDetails.statementMarkdown, statementPreview),
    [statementView, problemDetails.statementMarkdown, statementPreview],
  )

  function storeProblemDetails(nextDetails: ProblemDetailsDraft) {
    setProblemDetails(nextDetails)
    const storage = getDraftStorage()
    setDraftPersistenceAvailable(storage ? writeProblemDetailsDraft(storage, nextDetails) : false)
  }

  function updateProblemDetails<Key extends keyof ProblemDetailsDraft>(
    field: Key,
    value: ProblemDetailsDraft[Key],
  ) {
    storeProblemDetails({ ...problemDetails, [field]: value })
  }

  function addTagFromInput() {
    const result = addProblemTag(problemDetails.tags, problemDetails.tagInput)
    if (result.result === 'empty') return

    storeProblemDetails({ ...problemDetails, tags: result.tags, tagInput: '' })
    setTagFeedback(result.result === 'duplicate' ? 'That tag has already been added.' : '')
  }

  function updateEvaluation<Key extends keyof ProblemEvaluationDraft>(field: Key, value: ProblemEvaluationDraft[Key]) {
    setEvaluation((current) => ({ ...current, [field]: value }))
  }

  function updateStarter(language: keyof ProblemStarterDraft, source: string) {
    setStarters((current) => ({ ...current, [language]: source }))
  }

  async function saveProblemDraft() {
    if (saveLock.current) return
    if (settingsLoading) {
      setSaveMessage('Teacher platform settings are still loading. Wait for them to load before creating the draft.')
      return
    }
    if (!settings) {
      setSaveMessage(`Teacher platform settings are unavailable. Draft creation is disabled.${settingsError ? ` ${settingsError}` : ''}`)
      return
    }
    const built = buildProblemPayload(problemDetails, evaluation, starters, settings)
    if ('error' in built) { setSaveMessage(built.error ?? 'Complete the required problem configuration.'); return }
    saveLock.current = true; setSaving(true); setSaveMessage('')
    try {
      const created = await createTeacherProblem(built.value)
      notify('success', 'Problem draft created.')
      navigate(`/teacher/problems/${encodeURIComponent(created.id)}/edit`, { state: { version: created.version } })
    } catch (error) { notify('error', actionError);
      setSaveMessage(error instanceof ApiError ? error.message : 'The service could not create the problem draft.')
    } finally { saveLock.current = false; setSaving(false) }
  }

  return (
    <div className="page-stack create-problem-page">
      <PageHeading
        description="Work through each step to prepare a reusable problem."
        eyebrow="Teacher workspace"
        title="Create Problem"
      />

      <Card className="create-problem-wizard">
        <nav aria-label="Create problem progress" className="wizard-progress">
          <ol>
            {wizardSteps.map((step, index) => {
              const isComplete = index < currentStepIndex
              const isCurrent = index === currentStepIndex
              return (
                <li
                  aria-current={isCurrent ? 'step' : undefined}
                  className={[
                    'wizard-progress__step',
                    isComplete ? 'wizard-progress__step--complete' : '',
                    isCurrent ? 'wizard-progress__step--current' : '',
                  ].filter(Boolean).join(' ')}
                  key={step.title}
                >
                  <span aria-hidden="true" className="wizard-progress__marker">
                    {isComplete ? '✓' : index + 1}
                  </span>
                  <span className="wizard-progress__label">{step.title}</span>
                  <span className="visually-hidden">
                    {isComplete ? 'Completed' : isCurrent ? 'Current step' : 'Not started'}
                  </span>
                </li>
              )
            })}
          </ol>
        </nav>

        <section className={`wizard-step-panel${currentStepIndex === 0 ? ' wizard-step-panel--details' : ''}`}>
          <p className="wizard-step-panel__counter">Step {currentStepIndex + 1} of {wizardSteps.length}</p>
          <h2 aria-live="polite">{currentStep.title}</h2>
          {currentStepIndex === 0 ? (
            <div className="problem-details-content">
              <p className={`problem-draft-notice${draftPersistenceAvailable ? '' : ' problem-draft-notice--unavailable'}`} role="status">
                {draftPersistenceAvailable
                  ? 'This draft is kept in this browser tab and restored on refresh. It is not saved to the server.'
                  : 'Browser tab storage is unavailable. Values may not return after a refresh.'}
              </p>

              <div className="problem-details-grid">
              <div className="problem-details-grid__pair">
                <FormField error={wizardErrors.title} id="problem-title" label="Problem title">
                  <input
                    autoComplete="off"
                    id="problem-title"
                    name="title"
                    onChange={(event) => updateProblemDetails('title', event.currentTarget.value)}
                    placeholder="e.g. Find the shortest path"
                    type="text"
                    value={problemDetails.title}
                  />
                </FormField>

                <FormField error={wizardErrors.difficulty} id="problem-difficulty" label="Difficulty">
                  <select
                    id="problem-difficulty"
                    name="difficulty"
                    onChange={(event) => {
                      if (isProblemDifficulty(event.currentTarget.value)) {
                        updateProblemDetails('difficulty', event.currentTarget.value)
                      }
                    }}
                    value={problemDetails.difficulty}
                  >
                    <option value="">Select difficulty</option>
                    {problemDifficulties.map((difficulty) => (
                      <option key={difficulty} value={difficulty}>{difficulty}</option>
                    ))}
                  </select>
                </FormField>
              </div>

              <div className="problem-tags-field">
                <FormField id="problem-tag-input" label="Tags" hint="Type a tag and press Enter to add it.">
                  <input
                    aria-describedby="problem-tag-input-description"
                    autoComplete="off"
                    id="problem-tag-input"
                    onChange={(event) => {
                      updateProblemDetails('tagInput', event.currentTarget.value)
                      setTagFeedback('')
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        addTagFromInput()
                      }
                    }}
                    placeholder="Type a tag"
                    type="text"
                    value={problemDetails.tagInput}
                  />
                </FormField>
                {tagFeedback ? <p className="problem-tags-feedback" role="status">{tagFeedback}</p> : null}
                {problemDetails.tags.length > 0 ? (
                  <ul aria-label="Added tags" aria-live="polite" className="problem-tag-list">
                    {problemDetails.tags.map((tag, index) => (
                      <li className="problem-tag-chip" key={`${tag}-${index}`}>
                        <span>{tag}</span>
                        <button
                          aria-label={`Remove tag ${tag}`}
                          onClick={() => storeProblemDetails({
                            ...problemDetails,
                            tags: removeProblemTag(problemDetails.tags, index),
                          })}
                          type="button"
                        >
                          <span aria-hidden="true">×</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="markdown-editor">
                <div className="markdown-editor__toolbar">
                  <span className="markdown-editor__label" id="problem-statement-label">Problem statement (Markdown)</span>
                  <div aria-label="Problem statement view" className="markdown-editor__view-toggle" role="group">
                    <Button
                      aria-pressed={statementView === 'write'}
                      onClick={() => setStatementView('write')}
                      variant={statementView === 'write' ? 'primary' : 'secondary'}
                    >
                      Write
                    </Button>
                    <Button
                      aria-pressed={statementView === 'preview'}
                      onClick={() => setStatementView('preview')}
                      variant={statementView === 'preview' ? 'primary' : 'secondary'}
                    >
                      Preview
                    </Button>
                  </div>
                </div>
                <p className={`form-field__message${wizardErrors.statement ? ' form-field__message--error' : ''}`} id="problem-statement-description" role={wizardErrors.statement ? 'alert' : undefined}>{wizardErrors.statement ?? 'Write Markdown directly. Preview renders the formatted statement.'}</p>
                {statementViewModel.mode === 'write' ? (
                  <textarea
                    aria-describedby="problem-statement-description"
                    aria-labelledby="problem-statement-label"
                    id="problem-statement"
                    name="statementMarkdown"
                    onChange={(event) => updateProblemDetails('statementMarkdown', event.currentTarget.value)}
                    placeholder="Write the problem statement using Markdown…"
                    rows={12}
                    value={statementViewModel.source}
                  />
                ) : (
                  <div aria-label="Read-only Markdown preview" className="markdown-editor__preview" role="region">
                    <div className="markdown-editor__preview-header">
                      <span>Read-only preview</span>
                      <span aria-hidden="true" className="markdown-editor__preview-indicator" />
                    </div>
                    <div className="markdown-editor__preview-content">
                      {statementViewModel.isEmpty
                        ? <p className="markdown-editor__empty">Nothing to preview yet. Switch to Write to add your problem statement.</p>
                        : <div dangerouslySetInnerHTML={{ __html: statementViewModel.html }} />}
                    </div>
                  </div>
                )}
              </div>

              <div className="problem-details-grid__pair">
                <FormField error={wizardErrors.inputFormat} id="problem-input-format" label="Input format" hint="Describe how input is provided to the program.">
                  <textarea
                    aria-describedby="problem-input-format-description"
                    id="problem-input-format"
                    name="inputFormat"
                    onChange={(event) => updateProblemDetails('inputFormat', event.currentTarget.value)}
                    placeholder="Describe the input structure…"
                    rows={5}
                    value={problemDetails.inputFormat}
                  />
                </FormField>

                <FormField error={wizardErrors.outputFormat} id="problem-output-format" label="Output format" hint="Describe what the program should output.">
                  <textarea
                    aria-describedby="problem-output-format-description"
                    id="problem-output-format"
                    name="outputFormat"
                    onChange={(event) => updateProblemDetails('outputFormat', event.currentTarget.value)}
                    placeholder="Describe the expected output structure…"
                    rows={5}
                    value={problemDetails.outputFormat}
                  />
                </FormField>
              </div>

              <FormField error={wizardErrors.constraints} id="problem-constraints" label="Constraints" hint="List the input bounds or conditions that apply.">
                <textarea
                  aria-describedby="problem-constraints-description"
                  id="problem-constraints"
                  name="constraints"
                  onChange={(event) => updateProblemDetails('constraints', event.currentTarget.value)}
                  placeholder="For example, describe relevant value or size bounds…"
                  rows={5}
                  value={problemDetails.constraints}
                />
              </FormField>
              </div>
            </div>
          ) : null}
          {currentStepIndex === 1 ? (
            <div className="problem-configuration-content">
              <PlatformSettingsNotice error={settingsError} loading={settingsLoading} settings={settings} />
              <p className="form-field__message">Time and memory limits are checked against the displayed platform maximums when you save. Marks and scoring weights are validated before submission.</p>
              {wizardErrors.settings ? <p className="form-field__message form-field__message--error" role="alert">{wizardErrors.settings}</p> : null}
              <div className="problem-details-grid__pair">
                <FormField error={wizardErrors.timeMs} id="problem-time-ms" label="Time limit (ms)">
                  <input id="problem-time-ms" max={settings?.maxTimeMs} min="1" onChange={(event) => updateEvaluation('timeMs', event.currentTarget.value)} type="number" value={evaluation.timeMs} />
                </FormField>
                <FormField error={wizardErrors.memoryMiB} id="problem-memory-mib" label="Memory limit (MiB)">
                  <input id="problem-memory-mib" max={settings?.maxMemoryMiB} min="1" onChange={(event) => updateEvaluation('memoryMiB', event.currentTarget.value)} type="number" value={evaluation.memoryMiB} />
                </FormField>
              </div>
              <div className="problem-details-grid__pair">
                <FormField error={wizardErrors.marks} id="problem-marks" label="Marks">
                  <input id="problem-marks" min="0" onChange={(event) => updateEvaluation('marks', event.currentTarget.value)} type="number" value={evaluation.marks} />
                </FormField>
                <FormField id="problem-comparison" label="Output comparison">
                  <select id="problem-comparison" onChange={(event) => {
                    if (problemComparisons.some((option) => option === event.currentTarget.value)) {
                      updateEvaluation('comparison', event.currentTarget.value as ProblemEvaluationDraft['comparison'])
                    }
                  }} value={evaluation.comparison}>
                    <option value="trimTrailing">Ignore trailing whitespace (default)</option>
                    <option value="exact">Exact match</option>
                    <option value="tokens">Token-by-token</option>
                    <option value="float">Floating-point tolerance</option>
                  </select>
                </FormField>
              </div>
              {evaluation.comparison === 'float' ? <div className="problem-details-grid__pair"><FormField error={wizardErrors.tolerance} id="absolute-tolerance" label="Absolute tolerance"><input id="absolute-tolerance" type="number" min="0" max="1" step="any" value={evaluation.absTol ?? ''} onChange={(event) => updateEvaluation('absTol', event.currentTarget.value)} /></FormField><FormField id="relative-tolerance" label="Relative tolerance"><input id="relative-tolerance" type="number" min="0" max="1" step="any" value={evaluation.relTol ?? ''} onChange={(event) => updateEvaluation('relTol', event.currentTarget.value)} /></FormField></div> : null}
              <FormField id="problem-marking-notes" label="Marking notes">
                <textarea id="problem-marking-notes" onChange={(event) => updateEvaluation('markingNotes', event.currentTarget.value)} rows={4} value={evaluation.markingNotes} />
              </FormField>
              <div className="problem-details-grid__pair">
                <FormField error={wizardErrors.countPublic} id="problem-count-public" label="Count public cases in scoring">
                  <select id="problem-count-public" onChange={(event) => updateEvaluation('countPublic', event.currentTarget.value as ProblemEvaluationDraft['countPublic'])} value={evaluation.countPublic}>
                    <option value="">Choose an option</option><option value="yes">Yes</option><option value="no">No</option>
                  </select>
                </FormField>
                <FormField error={wizardErrors.stopOnFailure} id="problem-stop-on-failure" label="Stop evaluation on first failure">
                  <select id="problem-stop-on-failure" onChange={(event) => updateEvaluation('stopOnFailure', event.currentTarget.value as ProblemEvaluationDraft['stopOnFailure'])} value={evaluation.stopOnFailure}>
                    <option value="">Choose an option</option><option value="yes">Yes</option><option value="no">No</option>
                  </select>
                </FormField>
              </div>
              {settings?.aiEnabled ? <>
                <div className="problem-details-grid__pair">
                  <FormField error={wizardErrors.executionPercent} id="problem-execution-percent" label="Execution score weight (%)">
                    <input id="problem-execution-percent" max="100" min="0" onChange={(event) => updateEvaluation('executionPercent', event.currentTarget.value)} type="number" value={evaluation.executionPercent} />
                  </FormField>
                  <FormField error={wizardErrors.aiPercent} id="problem-ai-percent" label="AI score weight (%)">
                    <input id="problem-ai-percent" max="100" min="0" onChange={(event) => updateEvaluation('aiPercent', event.currentTarget.value)} type="number" value={evaluation.aiPercent} />
                  </FormField>
                </div>
                {evaluation.executionPercent || evaluation.aiPercent ? (
                <p className={`problem-weight-status${doJudgeWeightsSumTo100(evaluation.executionPercent, evaluation.aiPercent) ? '' : ' problem-weight-status--incomplete'}`} role="status">
                  {doJudgeWeightsSumTo100(evaluation.executionPercent, evaluation.aiPercent)
                    ? 'The entered weights total 100%.'
                    : 'Enter both weights so they total 100%. No default weighting is assumed.'}
                </p>
                ) : <p className="form-field__message">Execution and AI weights must total 100%; no illustrative weighting is prefilled.</p>}
              </> : settings?.aiEnabled === false ? <>
                <p className="problem-review-notice" role="status">AI scoring is disabled by platform settings. This draft will use execution scoring at 100% and AI scoring at 0%.</p>
                <FormField id="problem-execution-percent" label="Execution score weight (%)">
                  <input disabled id="problem-execution-percent" max="100" min="0" type="number" value="100" />
                </FormField>
              </> : <p className="form-field__message">Load platform settings to view scoring controls.</p>}
            </div>
          ) : null}
          {currentStepIndex === 2 ? (
            <div className="problem-configuration-content">
              <PlatformSettingsNotice error={settingsError} loading={settingsLoading} settings={settings} />
              <p className="form-field__message">Starter code will be included when you save the draft.</p>
              {settings && enabledStarterLanguages.length === 0 ? <p className="problem-review-notice" role="status">No starter-code languages are currently enabled by platform settings.</p> : null}
              {enabledStarterLanguages.map((language) => (
                <FormField id={`starter-${language.toLowerCase().replaceAll('+', 'p')}`} key={language} label={`${language} starter code`}>
                  <textarea
                    className="problem-starter-editor"
                    id={`starter-${language.toLowerCase().replaceAll('+', 'p')}`}
                    onChange={(event) => updateStarter(language, event.currentTarget.value)}
                    placeholder={`Enter ${language} starter code`}
                    rows={8}
                    spellCheck={false}
                    value={starters[language]}
                  />
                </FormField>
              ))}
            </div>
          ) : null}
          {currentStepIndex === 3 ? (
            <div className="problem-configuration-content">
              <p className="problem-review-notice" role="status">Saving creates a draft in your Teacher workspace. Verification and publication are separate steps.</p>
              <PlatformSettingsNotice error={settingsError} loading={settingsLoading} settings={settings} />
              {settings ? <ReviewSection title="Platform settings">
                <ReviewValue label="Maximum time limit (ms)" value={String(settings.maxTimeMs)} />
                <ReviewValue label="Maximum memory limit (MiB)" value={String(settings.maxMemoryMiB)} />
                <ReviewValue label="Enabled starter-code languages" value={enabledStarterLanguages.join(', ')} />
                <ReviewValue label="AI scoring" value={settings.aiEnabled ? 'Enabled' : 'Disabled'} />
              </ReviewSection> : null}
              {wizardErrors.form ? <p className="form-field__message form-field__message--error" role="alert">{wizardErrors.form}</p> : null}
              {payloadPreview && 'error' in payloadPreview ? <p className="form-field__message" role="status">The current form values do not yet produce a valid draft payload: {payloadPreview.error}</p> : null}
              <ReviewSection title="Problem details">
                <ReviewValue label="Title" value={problemDetails.title} />
                <ReviewValue label="Difficulty" value={problemDetails.difficulty} />
                <ReviewValue label="Tags" value={problemDetails.tags.join(', ')} />
                <ReviewValue label="Problem statement" value={problemDetails.statementMarkdown} />
                <ReviewValue label="Input format" value={problemDetails.inputFormat} />
                <ReviewValue label="Output format" value={problemDetails.outputFormat} />
                <ReviewValue label="Constraints" value={problemDetails.constraints} />
              </ReviewSection>
              <ReviewSection title="Evaluation settings">
                <ReviewValue label="Time limit (ms)" value={String(submittedPayload?.timeMs ?? evaluation.timeMs)} />
                <ReviewValue label="Memory limit (MiB)" value={String(submittedPayload?.memoryMiB ?? evaluation.memoryMiB)} />
                <ReviewValue label="Marks" value={evaluation.marks} />
                <ReviewValue label="Marking notes" value={evaluation.markingNotes} />
                <ReviewValue label="Comparison" value={evaluation.comparison} />{evaluation.comparison === 'float' ? <><ReviewValue label="Absolute tolerance" value={evaluation.absTol ?? ''} /><ReviewValue label="Relative tolerance" value={evaluation.relTol ?? ''} /></> : null}
                <ReviewValue label="Public cases counted" value={evaluation.countPublic} />
                <ReviewValue label="Stop on failure" value={evaluation.stopOnFailure} />
                <ReviewValue label="Execution weight (%)" value={settings?.aiEnabled === false ? '100' : submittedPayload?.executionPercent === undefined ? evaluation.executionPercent || 'Not included' : String(submittedPayload.executionPercent)} />
                <ReviewValue label="AI weight (%)" value={settings?.aiEnabled === false ? '0' : submittedPayload?.aiPercent === undefined ? evaluation.aiPercent || 'Not included' : String(submittedPayload.aiPercent)} />
              </ReviewSection>
              <ReviewSection title="Starter code">
                {settings && enabledStarterLanguages.length > 0
                  ? enabledStarterLanguages.map((language) => <ReviewValue key={language} label={language} value={String(submittedPayload?.starters[teacherLanguageCodes[language]] ?? starters[language])} />)
                  : settings ? <ReviewValue label="Starter code" value="No enabled languages" /> : null}
              </ReviewSection>
              {saveMessage ? <p className="admin-error-notice" role="alert">{saveMessage}</p> : null}
              <Button disabled={saving || settingsLoading || !settings} onClick={() => void saveProblemDraft()} type="button">{saving ? 'Creating draft…' : 'Create problem draft'}</Button>
            </div>
          ) : null}
        </section>

        <div className="wizard-actions">
          <Button
            disabled={isFirstStep}
            onClick={() => { setWizardErrors({}); setCurrentStepIndex((step) => Math.max(0, step - 1)) }}
            variant="secondary"
          >
            Back
          </Button>
          <div className="wizard-actions__right">
            <Button
              disabled={isLastStep}
              onClick={() => {
                const errors = validateProblemWizardStep(currentStepIndex as 0 | 1 | 2 | 3, problemDetails, evaluation, starters, settings, settingsLoading)
                setWizardErrors(errors)
                if (Object.keys(errors).length === 0) setCurrentStepIndex((step) => Math.min(wizardSteps.length - 1, step + 1))
              }}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

function ReviewSection({ title, children }: { title: string; children: ReactNode }) {
  return <section className="problem-review-section"><h3>{title}</h3><dl>{children}</dl></section>
}

function PlatformSettingsNotice({ loading, error, settings }: { loading: boolean; error: string; settings: TeacherSettings | null }) {
  if (loading) return <p className="teacher-integration-notice" role="status">Loading Teacher platform settings. Draft creation will remain disabled until settings are available.</p>
  if (!settings) return <p className="admin-error-notice" role="alert">Could not load Teacher platform settings{error ? `: ${error}` : '.'} Draft creation is disabled until the settings service is available.</p>

  const enabledLanguageNames = starterLanguages.filter((language) => settings.enabledLanguages.includes(teacherLanguageCodes[language]))
  return <p className="teacher-integration-notice" role="status">
    Platform maximums: {settings.maxTimeMs} ms and {settings.maxMemoryMiB} MiB. Enabled languages: {enabledLanguageNames.join(', ') || 'none'}. AI scoring: {settings.aiEnabled ? 'enabled' : 'disabled'}.
  </p>
}

function ReviewValue({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value || 'Not entered'}</dd></div>
}
