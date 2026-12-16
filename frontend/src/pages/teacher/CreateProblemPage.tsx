import DOMPurify from 'dompurify'
import { useMemo, useState } from 'react'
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

const wizardSteps = [
  { title: 'Problem Details', description: 'Add the core description and input/output details for your problem.' },
  { title: 'Evaluation Settings', description: 'Evaluation settings will be added in a later task.' },
  { title: 'Starter Code', description: 'Starter code fields will be added in a later task.' },
  { title: 'Review', description: 'The completed problem summary will appear here after the form sections are implemented.' },
] as const

function getDraftStorage() {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

export function CreateProblemPage() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [problemDetails, setProblemDetails] = useState<ProblemDetailsDraft>(() => {
    const storage = getDraftStorage()
    return storage ? readProblemDetailsDraft(storage) : { ...emptyProblemDetailsDraft, tags: [] }
  })
  const [draftPersistenceAvailable, setDraftPersistenceAvailable] = useState(() => Boolean(getDraftStorage()))
  const [tagFeedback, setTagFeedback] = useState('')
  const [statementView, setStatementView] = useState<StatementMode>('write')
  const currentStep = wizardSteps[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === wizardSteps.length - 1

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
                <FormField id="problem-title" label="Problem title">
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

                <FormField id="problem-difficulty" label="Difficulty">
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
                <p className="form-field__message" id="problem-statement-description">
                  Write Markdown directly. Preview renders the formatted statement.
                </p>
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
                <FormField id="problem-input-format" label="Input format" hint="Describe how input is provided to the program.">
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

                <FormField id="problem-output-format" label="Output format" hint="Describe what the program should output.">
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

              <FormField id="problem-constraints" label="Constraints" hint="List the input bounds or conditions that apply.">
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
          ) : (
            <p>{currentStep.description}</p>
          )}
        </section>

        <div className="wizard-actions">
          <Button
            disabled={isFirstStep}
            onClick={() => setCurrentStepIndex((step) => Math.max(0, step - 1))}
            variant="secondary"
          >
            Back
          </Button>
          <div className="wizard-actions__right">
            <Button
              disabled={isLastStep}
              onClick={() => setCurrentStepIndex((step) => Math.min(wizardSteps.length - 1, step + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
